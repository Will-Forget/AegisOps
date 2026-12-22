"""Official public catalog adapters. Never run registry commands or install dependencies."""

import asyncio
import hashlib
import io
import json
import re
import secrets
import stat
import tempfile
import time
import zipfile
from collections import Counter, OrderedDict
from pathlib import Path
from typing import Literal
from urllib.parse import urlsplit

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from aegisops.config.config import get_user_plugins_root
from aegisops.server.auth import require_admin, require_user
from aegisops.skill.skill import Skill

router = APIRouter(prefix="/skills/online")
SAFE = "https://safeskill.cn/web/v1/hub/skills/search"
S360 = "https://skillhub.360.com/api/v1"
ALI = "https://skills.alibaba.org.cn/skills/"
TENCENT = "https://api.skillhub.cn/api"
PROVIDERS = ("safe", "360", "ali", "tencent")
MAX_PICKS = 90
PER_SOURCE = 45
LIMIT = 12 * 1024 * 1024
# Opaque offers bind clicks to server-observed source metadata, never arbitrary URLs.
_offers = OrderedDict()
_lock = asyncio.Lock()


async def fetch(client, url, *, params=None, payload=None, archive=False):
    async with client.stream(
        "POST" if payload else "GET", url, params=params, json=payload, follow_redirects=False
    ) as r:
        if archive and r.is_redirect and url in {S360 + "/download", TENCENT + "/v1/download"}:
            target = r.headers["location"]
            parts = urlsplit(target)
            if (
                parts.scheme != "https"
                or parts.netloc
                != (
                    "cdn.skillhub.360.com"
                    if url.startswith(S360)
                    else "skillhub-1388575217.cos.accelerate.myqcloud.com"
                )
                or not parts.path.startswith("/skillhub/" if url.startswith(S360) else "/skills/")
            ):
                raise HTTPException(502, "下载地址不属于官方 CDN")
            return await fetch(client, target, archive=True)
        r.raise_for_status()
        body = bytearray()
        async for block in r.aiter_bytes():
            body.extend(block)
            if len(body) > (LIMIT if archive else 5 * 1024 * 1024):
                raise HTTPException(413, "来源文件过大")
        return bytes(body) if archive or url == ALI else json.loads(body)


def offer(provider, item):
    if provider in ("ali", "tencent"):
        name, author, source, version, category, tags, detail, count, title = (
            item[k]
            for k in ("name", "author", "source", "version", "category", "tags", "description", "count", "title")
        )
        score = None
        sha = ""
        blocked = False
    elif provider == "safe":
        name = item["name"]
        author = item.get("namespace") or ""
        version = item.get("latest_version") or "latest"
        source = "/".join([item["provider"], item.get("space") or author, name])
        sha = item.get("latest_sha256") or ""
        category = (item.get("category") or {}).get("field")
        score = item.get("trust_score")
        tags = (item.get("cn") or {}).get("llm_tags") or []
        detail = item.get("description") or item.get("summary")
        count = (item.get("stats") or {}).get("total_installs")
        title = item.get("display_name") or name
        blocked = not re.fullmatch("[a-fA-F0-9]{64}", sha) or (isinstance(score, (int, float)) and score < 60)
    else:
        name = item["slug"]
        source = item.get("publicPath") or name
        author = item.get("ownerHandle") or source.split("/")[0]
        version = (item.get("latestVersion") or {}).get("version") or item.get("version")
        sha = ""
        score = item.get("securityStatus") or "unknown"
        meta = item.get("tags") or {}
        category = meta.get("category")
        tags = meta.get("scene_tags") or []
        detail = item.get("summary_short") or item.get("summary")
        title = item.get("displayName") or name
        count = item.get("merged_installs")
        blocked = score not in ("safe", "unknown") or item.get("agentCompat") == "openclaw_only"
    if (
        not version
        or not re.fullmatch(r"[\w.+-]{1,96}", version)
        or not all(re.fullmatch(r"[\w@-][\w@.-]{0,140}", part) for part in [name, *source.split("/")])
    ):
        blocked = True
    token = secrets.token_urlsafe(24)
    if not blocked:
        _offers[token] = (time.monotonic() + 900, provider, name, source, version, sha)
        while len(_offers) > 4096:
            _offers.popitem(last=False)
    return dict(
        id=token,
        name=name,
        title=str(title)[:128],
        author=str(author)[:100],
        version=version,
        category=category or "other",
        tags=[str(t)[:32] for t in tags[:4]],
        description=str(detail or "")[:360],
        count=count,
        score=score,
        blocked=bool(blocked),
        source=source,
    )


_catalogs = {}


def eligible(provider, item):
    name = item.get("name" if provider == "safe" else "slug", "")
    if not isinstance(name, str) or not Skill._is_valid_name(name):
        return False
    if provider == "safe":
        score = item.get("trust_score")
        return isinstance(score, (int, float)) and score >= 80
    return item.get("securityStatus") == "safe" and item.get("agentCompat") == "portable"


async def picks(client, provider):
    # Limit discovery to a small, ranked window. Store neither package data nor upstream prompts.
    selected = {}
    authors = Counter()
    cursor = ""
    for page in (1, 2):
        if provider == "safe":
            response = await fetch(
                client,
                SAFE,
                params=dict(
                    page=page,
                    page_size=100,
                    status="published",
                    sort_by="total_installs",
                    sort_order="desc",
                    category="all",
                ),
            )
            batch = response["data"]["items"]
        else:
            params = {"limit": 100}
            if cursor:
                params["cursor"] = cursor
            response = await fetch(client, S360 + "/skills", params=params)
            batch = response["items"]
            cursor = response.get("nextCursor")
        for entry in batch:
            if not eligible(provider, entry):
                continue
            item = offer(provider, entry)
            if item["blocked"] or item["name"] in selected or authors[item["author"]] >= 6:
                continue
            authors[item["author"]] += 1
            selected[item["name"]] = item
            if len(selected) >= MAX_PICKS:
                break
        if len(selected) >= MAX_PICKS or not batch or (provider == "360" and not cursor):
            break
    priority = (
        "data-analysis",
        "pdf",
        "excel-xlsx",
        "xlsx",
        "docx",
        "word-docx",
        "pptx",
        "powerpoint-pptx",
        "automation-workflows",
        "github",
        "lark-sheets",
        "lark-doc",
        "lark-base",
        "azure-diagnostics",
        "azure-compliance",
        "docker-essentials",
        "healthcheck",
        "skill-creator",
        "find-skills",
    )
    rank = {name: i for i, name in enumerate(priority)}
    return sorted(selected.values(), key=lambda item: rank.get(item["name"], len(rank)))


ALIASES = {
    "find-skills-skill": "find-skills",
    "find-skill-skillhub": "find-skills",
    "ai-humanizer": "humanizer",
    "word-docx": "docx",
    "excel-xlsx": "xlsx",
    "powerpoint-pptx": "pptx",
}


def identity(name):
    normalized = re.sub(r"[-_.\s]+", "-", name.strip().casefold())
    return ALIASES.get(normalized, normalized)


def curated_catalogs(sources):
    # Resolve duplicates in a fixed order independent of which tab opened first.
    seen = set()
    catalogs = {}
    for provider in PROVIDERS:
        out = []
        for item in sources.get(provider, []):
            keys = {identity(item["name"]), identity(item.get("title") or item["name"])}
            if keys & seen:
                continue
            out.append(item)
            seen.update(keys)
            if len(out) == PER_SOURCE:
                break
        catalogs[provider] = {"items": out}
    return catalogs


def ali_entries(html):
    # Only read the public, non-executable catalog. No install commands from the site.
    match = re.search(r'<script[^>]*\bid=["\']skills-data["\'][^>]*>', html)
    if not match:
        raise ValueError("Missing catalog")
    items, _ = json.JSONDecoder().raw_decode(html[match.end() :].lstrip())
    for entry in items:
        source = re.fullmatch(
            r"https://(?:www\.)?skills\.sh/([\w.-]+)/([\w.-]+)/([a-z0-9-]+)/?", entry.get("source", "")
        )
        if not source:
            continue
        author, repo, slug = source.groups()
        yield dict(
            name=slug,
            title=entry["name"],
            source=f"{author}/{repo}/{slug}",
            author=author,
            version="HEAD",
            category=entry["category"],
            tags=entry.get("tags", []),
            description=entry["description"],
            count=None,
        )


def tencent_entries(data):
    for entry in data["data"]["skills"]:
        ns = entry.get("namespace") or {}
        name = entry["slug"]
        owner = ns.get("handle")
        if not owner or ns.get("publicSlug") != name or entry.get("category") == "pay-skill":
            continue
        yield dict(
            name=name,
            title=entry.get("name") or name,
            source=owner + "/" + name,
            author=entry.get("ownerName") or owner,
            version=entry["version"],
            category=entry.get("category"),
            tags=[x["name"] for x in entry.get("subCategories") or []],
            description=entry.get("description_zh") or entry.get("description"),
            count=entry.get("installs"),
        )


async def extra_picks(client, provider):
    if provider == "ali":
        entries = ali_entries((await fetch(client, ALI)).decode("utf8"))
    else:
        entries = tencent_entries(
            await fetch(
                client, TENCENT + "/skills", params={"page": 1, "pageSize": 100, "sortBy": "stars", "order": "desc"}
            )
        )
    selected = {}
    authors = Counter()
    for entry in entries:
        if not Skill._is_valid_name(entry["name"]) or authors[entry["author"]] >= 6:
            continue
        if entry["name"] in selected:
            continue
        item = offer(provider, entry)
        if not item["blocked"]:
            selected[item["name"]] = item
            authors[entry["author"]] += 1
        if len(selected) >= MAX_PICKS:
            break
    return sorted(
        selected.values(),
        key=lambda i: (
            i["name"]
            not in {
                "tencent-docs",
                "ima-skills",
                "summarize",
                "markdown-converter",
                "wps-office-suite",
                "teach",
                "domain-modeling",
                "grill-with-docs",
                "diagnosing-bugs",
            }
        ),
    )


_catalog_lock = asyncio.Lock()


@router.get("/catalog")
async def catalog(provider: Literal["safe", "360", "ali", "tencent"], _user=Depends(require_user)):
    async with _catalog_lock:
        if not _catalogs or _catalogs[provider][0] <= time.monotonic():

            async def load(client, source):
                try:
                    adapter = extra_picks if source in ("ali", "tencent") else picks
                    return await asyncio.wait_for(adapter(client, source), timeout=15)
                except (
                    asyncio.TimeoutError,
                    httpx.HTTPError,
                    ValueError,
                    KeyError,
                    TypeError,
                    AttributeError,
                    HTTPException,
                ):
                    return []

            async with httpx.AsyncClient(timeout=12) as c:
                groups = await asyncio.gather(*(load(c, key) for key in PROVIDERS))
            catalogs = curated_catalogs(dict(zip(PROVIDERS, groups)))
            expiry = time.monotonic() + (600 if all(groups) else 60)
            _catalogs.update({k: (expiry, v) for k, v in catalogs.items()})
        result = _catalogs[provider][1]
        if not result["items"]:
            raise HTTPException(502, "暂时无法获取精选技能，可点击查看更多技能访问官网")
        return result


async def download(c, record):
    _, provider, name, source, version, sha = record
    if provider == "ali":
        owner, repo, slug = source.split("/")
        if slug != name:
            raise ValueError("Invalid source")
        return await fetch(c, f"https://codeload.github.com/{owner}/{repo}/zip/HEAD", archive=True)
    if provider == "tencent":
        details = await fetch(c, TENCENT + "/v1/skills/" + name)
        if (
            details["namespace"]["handle"] + "/" + details["namespace"]["publicSlug"] != source
            or details["latestVersion"]["version"] != version
        ):
            raise HTTPException(409, "作者或版本变化，请刷新后重试")
        reports = (details.get("securityReports") or {}).values()
        if not reports or any(
            not isinstance(x, dict) or x.get("status") not in ("benign", "safe", "clean") for x in reports
        ):
            raise HTTPException(422, "腾讯安全检测未通过或报告不完整，未安装")
        return await fetch(c, TENCENT + "/v1/download", params={"slug": name, "version": version}, archive=True)
    if provider == "safe":
        data = await fetch(
            c, "https://hubapi.safeskill.cn/api/v1/resolve", payload={"source": f"safeskill://{source}@{version}"}
        )
        if data.get("data", data).get("artifact_digest") != sha:
            raise HTTPException(409, "技能包版本已变化，请刷新目录")
        raw = await fetch(c, "https://skills-cdn.safeskill.cn/downloads/v1/artifacts/" + sha, archive=True)
        if hashlib.sha256(raw).hexdigest() != sha:
            raise HTTPException(422, "技能包摘要不匹配")
        return raw
    data = await fetch(c, S360 + "/skills/" + name)
    if data["skill"]["publicPath"] != source or data["latestVersion"]["version"] != version:
        raise HTTPException(409, "作者或版本已变化，请刷新目录")
    if (
        (data.get("security") or {}).get("status") != "safe"
        or data.get("agentCompat") == "openclaw_only"
        or (data.get("moderation") or {}).get("isRemoved")
    ):
        raise HTTPException(422, "当前版本未通过来源安全或兼容性检查")
    return await fetch(c, S360 + "/download", params={"slug": name, "version": version}, archive=True)


def unpack(raw, staging, repo_skill=None):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        entries = z.infolist()
        if repo_skill:
            # Extract only the selected skill, never the rest of a multi-skill repository.
            docs = [p.filename for p in entries if p.filename.endswith("/SKILL.md")]
            matches = [p for p in docs if p.endswith("/" + repo_skill + "/SKILL.md")]
            if not matches and len(docs) == 1:
                matches = docs
            if len(matches) != 1:
                raise ValueError("无法唯一定位技能目录")
            prefix = matches[0][: -len("SKILL.md")]
            entries = [p for p in entries if p.filename.startswith(prefix)]
        if len(entries) > 256 or sum(x.file_size for x in entries) > 32 * 1024 * 1024:
            raise ValueError("解压超限")
        seen = set()
        for entry in entries:
            parts = entry.filename.rstrip("/").split("/")
            if (
                len(parts) > 12
                or any(
                    not part or part in (".", "..") or ":" in part or "\\" in part or part.endswith((".", " "))
                    for part in parts
                )
                or stat.S_IFMT(entry.external_attr >> 16) not in (0, stat.S_IFDIR, stat.S_IFREG)
                or entry.filename.casefold() in seen
            ):
                raise ValueError("不支持的压缩包条目")
            seen.add(entry.filename.casefold())
            dest = staging.joinpath(*parts)
            if entry.is_dir():
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open("xb") as fp:
                fp.write(z.read(entry))
    docs = list(staging.rglob("SKILL.md"))
    if len(docs) != 1 or docs[0].stat().st_size > 512 * 1024:
        raise ValueError("需要单个 SKILL.md")
    info = Skill._parse_skill_md(str(docs[0]), source="user")
    if not info or getattr(info, "ui_hidden", False):
        raise ValueError("不兼容的技能说明")
    return docs[0].parent, info.name


class Install(BaseModel):
    id: str = Field(min_length=20, max_length=64)


@router.post("/install")
async def install(body: Install, _admin=Depends(require_admin)):
    record = _offers.get(body.id)
    if not record or record[0] < time.monotonic():
        raise HTTPException(409, "目录已过期，请刷新后重试")
    try:
        async with httpx.AsyncClient(timeout=20) as c:
            raw = await download(c, record)
    except (httpx.HTTPError, KeyError, TypeError, ValueError) as exc:
        raise HTTPException(502, "无法从官方源下载该版本，请稍后重试") from exc
    return await store_package(record, raw)


async def store_package(record, raw):
    try:
        root = get_user_plugins_root() / "skills"
        root.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=root.parent, prefix=".catalog-") as temp:
            folder, name = await asyncio.to_thread(
                unpack, raw, Path(temp) / "package", record[2] if record[1] == "ali" else None
            )
            if name != record[2]:
                raise HTTPException(422, "包内技能名与目录不一致，已停止安装")
            async with _lock:
                Skill.clear_cache()
                target = root / name
                if (
                    target.exists()
                    or target.is_symlink()
                    or any(identity(info.name) == identity(name) for info in await Skill.all())
                ):
                    raise HTTPException(409, "存在同名技能，未覆盖")
                Skill.set_disabled(name, True)
                folder.rename(target)
                Skill.clear_cache()
        return {"name": name, "disabled": True}
    except (ValueError, zipfile.BadZipFile, RuntimeError, OSError) as exc:
        raise HTTPException(422, "安装失败，请检查技能包格式、兼容性和目录权限") from exc
