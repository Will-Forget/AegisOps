"""Server-side bridge between the asset-map page and the cyberspace mapping engines.

The browser page is served by AegisOps on another origin, so it cannot call the
mapping engines directly. These handlers run inside AegisOps and expose a small
JSON envelope the page can call:

    {"ok": true, ...} | {"ok": false, "error": "..."}

Routing:
  * FOFA / ZoomEye / Shodan are proxied through CyberStrikeAI (with adaptive
    retries when an account tier rejects a requested return field).
  * Quake is called directly with its own API key (the engine's shared proxy
    always sends ``latest=false``, which some 360 accounts reject with q2001).
  * ZoomEye is called directly when its own key is stored, with automatic
    fallback between api.zoomeye.ai and api.zoomeye.org (region-restricted).
  * Hunter (鹰图) is called directly as well.

Keys live in ``~/.aegisops/config/.secret.json`` as:
  cyberstrikeai_base_url / cyberstrikeai_username / cyberstrikeai_password
  hunter_api_key / hunter_base_url
  quake_api_key / quake_base_url
  zoomeye_api_key / zoomeye_base_url
"""

from __future__ import annotations

import base64
import json
import os
import re
import ssl
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

PROVIDERS = ("fofa", "zoomeye", "quake", "shodan", "hunter")
PROXY_PROVIDERS = ("fofa", "zoomeye", "quake", "shodan")
DEFAULT_BASE_URLS = {
    "fofa": "https://fofa.info/api/v1/search/all",
    "zoomeye": "https://api.zoomeye.ai/v2/search",
    "quake": "https://quake.360.net/api/v3/search/quake_service",
    "shodan": "https://api.shodan.io",
    "hunter": "https://hunter.qianxin.com/openApi/search",
}
HUNTER_DEFAULT_FIELDS = "ip,port,url,domain,web_title,protocol,status_code,country,province,city,isp,as_org,os"
ZOOMEYE_ALT_BASE = "https://api.zoomeye.org/v2/search"
ZOOMEYE_DEFAULT_FIELDS = "ip,port,domain,hostname,title,service,app,country,province,city,os,isp,org"
QUAKE_DEFAULT_FIELDS = (
    "ip,port,service.name,service.http.title,service.http.server,"
    "location.country_cn,location.province_cn,location.city_cn"
)
MAX_RESULT_SIZE = {"fofa": 10000, "zoomeye": 10000, "quake": 10000, "shodan": 1000, "hunter": 100}
HUNTER_PAGE_SIZES = (10, 50, 100)
DEFAULT_ENGINE_URL = "https://127.0.0.1:8085"
DEFAULT_TIMEOUT_SECONDS = 15

# The engine listens on a self-signed local certificate; the connection stays on loopback.
_SSL_CONTEXT = ssl._create_unverified_context()
_TOKEN = {"value": "", "expires": 0.0}


# --------------------------------------------------------------------------- engine login


def _credentials(ctx):
    try:
        base = str(ctx.secrets.get("cyberstrikeai_base_url", "") or DEFAULT_ENGINE_URL).strip().rstrip("/")
        username = str(ctx.secrets.get("cyberstrikeai_username", "") or "").strip()
        password = str(ctx.secrets.get("cyberstrikeai_password", "") or "").strip()
    except Exception:
        return DEFAULT_ENGINE_URL, "", ""
    return base or DEFAULT_ENGINE_URL, username, password


def _error_message(body, fallback):
    if isinstance(body, dict):
        for key in ("error", "message", "detail", "msg"):
            value = body.get(key)
            if isinstance(value, str) and value.strip():
                return value.strip()
    if isinstance(body, str) and body.strip():
        return body.strip()[:300]
    return fallback


def _request(url, method="GET", payload=None, headers=None, timeout=DEFAULT_TIMEOUT_SECONDS):
    data = None
    request_headers = {"Accept": "application/json"}
    if payload is not None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        request_headers["Content-Type"] = "application/json"
    if headers:
        request_headers.update(headers)
    req = urllib.request.Request(url, data=data, headers=request_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=_SSL_CONTEXT) as resp:
            raw = resp.read()
            status = resp.status
    except urllib.error.HTTPError as exc:
        try:
            raw = exc.read() or b""
        except Exception:
            raw = b""
        status = exc.code
    except Exception as exc:
        return 0, {"error": "无法连接测绘引擎服务: %s" % str(exc)[:160]}
    if not raw:
        return status, {}
    try:
        return status, json.loads(raw.decode("utf-8"))
    except Exception:
        text = raw.decode("utf-8", "replace").strip()
        return status, {"error": (text[:300] if text and not text.startswith("<") else "测绘引擎返回异常 (HTTP %s)" % status)}


def _login(ctx, force=False):
    base, username, password = _credentials(ctx)
    now = time.time()
    if not force and _TOKEN["value"] and _TOKEN["expires"] > now + 30:
        return base, _TOKEN["value"], ""
    if not username or not password:
        return base, "", "未配置测绘引擎账号密钥（.secret.json: cyberstrikeai_username / cyberstrikeai_password）"
    status, body = _request(base + "/api/auth/login", "POST", {"username": username, "password": password}, timeout=10)
    token = body.get("token") if isinstance(body, dict) else ""
    if status != 200 or not token:
        return base, "", _error_message(body, "登录测绘引擎失败 (HTTP %s)" % status)
    ttl = 11 * 3600.0
    try:
        expires_at = body.get("expires_at")
        if expires_at:
            expires = datetime.fromisoformat(str(expires_at).replace("Z", "+00:00"))
            ttl = max(60.0, expires.timestamp() - now - 60)
    except Exception:
        pass
    _TOKEN["value"] = str(token)
    _TOKEN["expires"] = now + ttl
    return base, _TOKEN["value"], ""


def _authed(ctx, path, method="GET", payload=None, timeout=DEFAULT_TIMEOUT_SECONDS):
    base, token, error = _login(ctx)
    if error:
        return 0, {"error": error}
    status, body = _request(base + path, method, payload, {"Authorization": "Bearer " + token}, timeout=timeout)
    if status == 401:
        base, token, error = _login(ctx, force=True)
        if error:
            return 0, {"error": error}
        status, body = _request(base + path, method, payload, {"Authorization": "Bearer " + token}, timeout=timeout)
    return status, body


async def _read_json(request):
    try:
        raw = await request.body()
        data = json.loads(raw.decode("utf-8") or "{}")
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


# --------------------------------------------------------------------------- secrets


def _secret_file_path():
    override = os.environ.get("AEGISOPS_SECRET_FILE", "").strip()
    if override:
        return override
    config_dir = os.environ.get("AEGISOPS_CONFIG_DIR", "").strip()
    if config_dir:
        return os.path.join(config_dir, ".secret.json")
    return os.path.join(os.path.expanduser("~"), ".aegisops", "config", ".secret.json")


def _service_secrets(ctx, prefix, default_url):
    try:
        key = str(ctx.secrets.get(prefix + "_api_key", "") or "").strip()
        base = str(ctx.secrets.get(prefix + "_base_url", "") or "").strip().rstrip("/")
    except Exception:
        return "", default_url
    return key, base or default_url


def _save_secret_values(values):
    """Merge values into the AegisOps .secret.json file (atomic replace)."""
    path = _secret_file_path()
    try:
        with open(path, "r", encoding="utf-8") as handle:
            data = json.load(handle)
        if not isinstance(data, dict):
            data = {}
    except Exception:
        data = {}
    changed = False
    for key, value in values.items():
        if value:
            data[key] = value
            changed = True
    if not changed:
        return
    directory = os.path.dirname(path)
    if directory and not os.path.isdir(directory):
        os.makedirs(directory, exist_ok=True)
    fd, tmp_path = tempfile.mkstemp(prefix=".secret-", suffix=".json", dir=directory or ".")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(data, handle, ensure_ascii=False, indent=2)
        try:
            os.chmod(tmp_path, 0o600)
        except Exception:
            pass
        os.replace(tmp_path, path)
    except Exception:
        try:
            os.unlink(tmp_path)
        except Exception:
            pass
        raise


# --------------------------------------------------------------------------- engine config


def _provider_info(body, provider, base_url_override=None):
    section = body.get(provider) if isinstance(body, dict) and isinstance(body.get(provider), dict) else {}
    key = str(section.get("api_key") or "").strip()
    # CyberStrikeAI returns "********" for a stored key, so any non-empty value means configured.
    configured = bool(key)
    base_url = str(section.get("base_url") or "").strip() or base_url_override or DEFAULT_BASE_URLS[provider]
    return {"configured": configured, "base_url": base_url}


async def engine_config(ctx, request):
    """Return which engines have an API key configured, without exposing the keys."""
    try:
        status, body = _authed(ctx, "/api/config")
        if status != 200 or not isinstance(body, dict):
            return {"ok": False, "status": status, "error": _error_message(body, "读取测绘引擎配置失败 (HTTP %s)" % status)}
        providers = {}
        for provider in PROXY_PROVIDERS:
            providers[provider] = _provider_info(body, provider)
        quake_key, quake_base = _service_secrets(ctx, "quake", DEFAULT_BASE_URLS["quake"])
        if quake_key:
            providers["quake"]["configured"] = True
            if not providers["quake"]["base_url"]:
                providers["quake"]["base_url"] = quake_base
        zoomeye_key, zoomeye_base = _service_secrets(ctx, "zoomeye", "")
        if zoomeye_key:
            providers["zoomeye"]["configured"] = True
            if zoomeye_base:
                providers["zoomeye"]["base_url"] = zoomeye_base
        hunter_key, hunter_base = _service_secrets(ctx, "hunter", DEFAULT_BASE_URLS["hunter"])
        providers["hunter"] = {"configured": bool(hunter_key), "base_url": hunter_base}
        return {"ok": True, "providers": providers}
    except Exception as exc:
        return {"ok": False, "error": "读取测绘引擎配置失败: %s" % str(exc)[:160]}


async def engine_config_save(ctx, request):
    """Merge a single engine's API key / base URL into the engine config."""
    try:
        data = await _read_json(request)
        provider = str(data.get("provider") or "").strip().lower()
        if provider not in PROVIDERS:
            return {"ok": False, "error": "不支持的测绘引擎"}

        new_key = data.get("api_key")
        if isinstance(new_key, str):
            new_key = new_key.strip()
            if new_key and not any(ch != "*" for ch in new_key):
                new_key = ""
        else:
            new_key = ""

        new_base = data.get("base_url")
        if isinstance(new_base, str):
            new_base = new_base.strip()
            if new_base and not (new_base.startswith("http://") or new_base.startswith("https://")):
                return {"ok": False, "error": "Base URL 需以 http:// 或 https:// 开头"}
            new_base = new_base[:500]
        else:
            new_base = ""

        if provider == "hunter":
            _save_secret_values({"hunter_api_key": new_key, "hunter_base_url": new_base})
            current_key, current_base = _service_secrets(ctx, "hunter", DEFAULT_BASE_URLS["hunter"])
            return {
                "ok": True,
                "provider": {"configured": bool(current_key), "base_url": current_base, "applied": True},
            }

        status, body = _authed(ctx, "/api/config")
        if status != 200 or not isinstance(body, dict):
            return {"ok": False, "status": status, "error": _error_message(body, "读取测绘引擎配置失败 (HTTP %s)" % status)}

        section = _provider_info(body, provider)
        merged = {"api_key": "" if not section["configured"] else "********", "base_url": section["base_url"]}
        current = body.get(provider) if isinstance(body.get(provider), dict) else {}
        current_key = str(current.get("api_key") or "").strip()
        if current_key:
            merged["api_key"] = current_key
        if new_key:
            merged["api_key"] = new_key
        if new_base:
            merged["base_url"] = new_base

        status, body = _authed(ctx, "/api/config", "PUT", {provider: merged})
        if status != 200:
            return {"ok": False, "status": status, "error": _error_message(body, "保存测绘引擎配置失败 (HTTP %s)" % status)}

        if provider == "quake":
            # The page calls Quake directly with its own stored key.
            _save_secret_values({"quake_api_key": new_key, "quake_base_url": merged["base_url"]})
        if provider == "zoomeye":
            # ZoomEye search calls the regional API directly; mirror the key/base into AegisOps secrets.
            _save_secret_values(
                {"zoomeye_api_key": new_key, "zoomeye_base_url": new_base or merged["base_url"]}
            )

        apply_status, apply_body = _authed(ctx, "/api/config/apply", "POST", {})
        info = _provider_info({provider: merged}, provider)
        info["applied"] = apply_status == 200
        if apply_status != 200:
            info["apply_error"] = _error_message(apply_body, "配置已写入但热加载失败，请重启测绘引擎")
        return {"ok": True, "provider": info}
    except Exception as exc:
        return {"ok": False, "error": "保存测绘引擎配置失败: %s" % str(exc)[:160]}


# --------------------------------------------------------------------------- Quake (direct)


def _value_by_path(row, path):
    if not isinstance(row, dict):
        return None
    if path in row:
        return row.get(path)
    current = row
    for part in path.split("."):
        if isinstance(current, dict) and part in current:
            current = current.get(part)
        else:
            return None
    return current


def _flatten_row(row, prefix=""):
    out = {}
    if not isinstance(row, dict):
        return out
    for key, value in row.items():
        name = "%s.%s" % (prefix, key) if prefix else str(key)
        if isinstance(value, dict):
            out.update(_flatten_row(value, name))
        else:
            out[name] = value
    return out


def _quake_bad_fields(message):
    names = []
    for group in re.findall(r"\[([^\]]+)\]", message or ""):
        for token in re.findall(r"'([^']+)'", group):
            names.append(token)
        for token in re.findall(r'"([^"]+)"', group):
            names.append(token)
    return names


def _quake_search(ctx, query, size, page, fields, full):
    key, base = _service_secrets(ctx, "quake", DEFAULT_BASE_URLS["quake"])
    if not key:
        return None  # no dedicated Quake key stored: fall back to the shared engine proxy
    endpoint = base
    if not endpoint.rstrip("/").endswith("/quake_service"):
        endpoint = endpoint.rstrip("/") + "/api/v3/search/quake_service"
    include = [item.strip() for item in fields.split(",") if item.strip()]
    include = [item for item in include if all(ch.isalnum() or ch in "._-" for ch in item)][:40]
    if not include:
        include = [item.strip() for item in QUAKE_DEFAULT_FIELDS.split(",")]

    notes = []
    latest = True if full else None
    last_error = ""
    try:
        for _ in range(8):
            body = {"query": query, "size": size, "start": (page - 1) * size}
            if include:
                body["include"] = include
            if latest is True:
                body["latest"] = True
            status, response = _request(endpoint, "POST", body, {"X-QuakeToken": key}, timeout=25)
            if status in (401, 403):
                return {"ok": False, "status": status, "error": "Quake 鉴权失败，请检查 360 Quake API Key 是否有效"}
            if status == 429:
                return {"ok": False, "status": 429, "error": "Quake 调用过于频繁，请稍后重试"}
            if status != 200 or not isinstance(response, dict):
                return {"ok": False, "status": status, "error": _error_message(response, "Quake 查询失败 (HTTP %s)" % status)}
            code = str(response.get("code"))
            if code in ("0", "200"):
                rows = response.get("data") if isinstance(response.get("data"), list) else []
                meta = response.get("meta") if isinstance(response.get("meta"), dict) else {}
                pagination = meta.get("pagination") if isinstance(meta.get("pagination"), dict) else {}
                try:
                    total = int(pagination.get("total") or response.get("total") or 0)
                except Exception:
                    total = 0
                projected = []
                for row in rows:
                    if not isinstance(row, dict):
                        continue
                    item = {}
                    for base_field in ("ip", "port"):
                        value = _value_by_path(row, base_field)
                        if value is not None:
                            item[base_field] = value
                    for field in include:
                        value = _value_by_path(row, field)
                        if value is not None:
                            item[field] = value
                    if not item:
                        item = _flatten_row(row)
                    projected.append(item)
                payload = {
                    "provider": "quake",
                    "query": query,
                    "size": size,
                    "page": page,
                    "total": total,
                    "fields": include,
                    "results_count": len(projected),
                    "results": projected,
                }
                if notes:
                    payload["warning"] = "；".join(notes)
                return {"ok": True, "data": payload}

            message = str(response.get("message") or "Quake 返回错误")
            last_error = message
            removed = False
            if "筛选字段" in message or "include" in message.lower():
                bad = [name for name in _quake_bad_fields(message) if name in include]
                if bad:
                    include = [item for item in include if item not in bad]
                    notes.append("当前账号不允许返回字段 %s，已自动移除" % ", ".join(bad))
                    removed = True
            if removed:
                continue
            if code == "q2001" and latest is True:
                # Some accounts reject latest=true on this endpoint; retry on the full index.
                latest = None
                notes.append("当前账号不支持「最新数据」参数，已按全量库查询")
                continue
            if code == "q3005" or "频繁" in message:
                return {
                    "ok": False,
                    "status": 429,
                    "error": "Quake 返回 q3005「调用API过于频繁」：可能是调用间隔过短，或账号的免费 API 查询次数已用尽（请到 360 Quake 控制台查看剩余 API 次数 / 积分）",
                }
            if code == "q5000":
                return {"ok": False, "status": 502, "error": "Quake 查询语法有误或服务异常：%s" % message}
            if code == "q2001":
                return {"ok": False, "status": 400, "error": "Quake 拒绝请求（账号权限或参数受限）：%s" % message}
            return {"ok": False, "status": 400, "error": message}
        return {"ok": False, "status": 400, "error": last_error or "Quake 查询失败"}
    except Exception as exc:
        return {"ok": False, "error": "Quake 查询失败: %s" % str(exc)[:160]}


# --------------------------------------------------------------------------- ZoomEye (direct, region aware)


def _zoomeye_candidates(base):
    raw = str(base or "").strip().rstrip("/")
    parts = urllib.parse.urlsplit(raw)
    if parts.scheme in ("http", "https") and parts.netloc:
        path = parts.path if "/search" in parts.path else "/v2/search"
        primary = urllib.parse.urlunsplit((parts.scheme, parts.netloc, path, parts.query, ""))
    else:
        primary = DEFAULT_BASE_URLS["zoomeye"]
    if "api.zoomeye.org" in primary:
        alternate = "https://api.zoomeye.ai/v2/search"
    else:
        alternate = ZOOMEYE_ALT_BASE
    return [primary] if primary == alternate else [primary, alternate]


def _zoomeye_search(ctx, query, size, page, fields, full=False):
    """Call ZoomEye's regional v2 API directly; returns ``None`` when no direct key is stored."""
    key, base = _service_secrets(ctx, "zoomeye", "")
    if not key:
        return None
    field_list = [item.strip() for item in (fields or "").split(",") if item.strip()]
    if not field_list:
        field_list = [item.strip() for item in ZOOMEYE_DEFAULT_FIELDS.split(",")]
    endpoint_list = _zoomeye_candidates(base or DEFAULT_BASE_URLS["zoomeye"])
    payload = {
        "qbase64": base64.b64encode(query.encode("utf-8")).decode("ascii"),
        "page": page,
        "pagesize": size,
        "fields": ",".join(field_list),
    }
    attempts = []
    for endpoint in endpoint_list:
        status, body = _request(endpoint, "POST", payload, {"API-KEY": key}, timeout=25)
        if isinstance(body, dict):
            message = str(body.get("message") or body.get("error") or "").strip() or _error_message(
                body, "ZoomEye 查询失败 (HTTP %s)" % status
            )
        else:
            message = _error_message(body, "ZoomEye 查询失败 (HTTP %s)" % status)
        code = body.get("code") if isinstance(body, dict) else None
        data = body.get("data") if isinstance(body, dict) else None
        rows = data if isinstance(data, list) else None
        if rows is None and isinstance(data, dict):
            for nested in ("data", "matches", "result", "list"):
                if isinstance(data.get(nested), list):
                    rows = data.get(nested)
                    break
        message_low = message.lower()
        success_code = code in (None, 0, "0", 60000, "60000")
        benign_message = message_low in ("", "success", "ok", "successful", "successful.")
        if status == 200 and rows is not None and success_code and benign_message:
            projected = []
            for row in rows:
                if not isinstance(row, dict):
                    continue
                item = {}
                for field in field_list:
                    value = _value_by_path(row, field)
                    if value is not None:
                        item[field] = value
                projected.append(item if item else row)
            try:
                total = int(body.get("total") or body.get("total_count") or 0)
            except Exception:
                total = 0
            return {
                "ok": True,
                "data": {
                    "provider": "zoomeye",
                    "query": query,
                    "size": size,
                    "page": page,
                    "total": total,
                    "fields": field_list,
                    "results_count": len(projected),
                    "results": projected,
                },
            }
        err_status = status if status != 200 else 400
        attempts.append((endpoint, err_status, message))
        if "not available in your area" in message_low or "another region" in message_low:
            # Region mismatch: try the other ZoomEye regional endpoint before giving up.
            continue
        break

    saw_area = any("not available in your area" in msg.lower() for _, _, msg in attempts)
    saw_region = any("another region" in msg.lower() for _, _, msg in attempts)
    if saw_area and saw_region:
        return {
            "ok": False,
            "status": 403,
            "error": (
                "ZoomEye 地区与 Key 不匹配：当前 Key 属于国际站 (api.zoomeye.ai)，"
                "但本机网络出口位于中国大陆，国际站接口在本地不可用；国内站 (api.zoomeye.org) 又不接受国际站 Key。"
                "解决方式：① 到钟馗之眼国内站 (zoomeye.org) 申请 API Key 后填入引擎配置；"
                "② 或让服务器通过可访问国际站的网络/代理调用。"
            ),
        }
    if saw_area:
        return {
            "ok": False,
            "status": 403,
            "error": "ZoomEye 接口在当前网络地区不可用：api.zoomeye.ai 拒绝该地区访问，请改用 zoomeye.org 的接口与对应 Key。",
        }
    if attempts:
        endpoint, err_status, message = attempts[-1]
        if err_status in (401, 403) or "login_required" in message.lower() or "api key not recognized" in message.lower():
            message = "ZoomEye 鉴权失败，请检查 API Key 与站点是否匹配（国内站 zoomeye.org / 国际站 zoomeye.ai）：%s" % message
        return {"ok": False, "status": err_status, "error": message}
    return {"ok": False, "status": 502, "error": "ZoomEye 查询失败"}


# --------------------------------------------------------------------------- Hunter (direct)


def _hunter_search(ctx, query, size, page, fields, is_web_raw):
    key, base = _service_secrets(ctx, "hunter", DEFAULT_BASE_URLS["hunter"])
    if not key:
        return {
            "ok": False,
            "status": 400,
            "error": "Hunter（鹰图）未配置：请在引擎配置中填写 Hunter API Key",
            "need": ["hunter.api_key"],
        }
    endpoint = base
    if "/openApi/" not in endpoint:
        endpoint = endpoint.rstrip("/") + "/openApi/search"
    try:
        try:
            is_web = int(is_web_raw if is_web_raw is not None else 3)
        except Exception:
            is_web = 3
        if is_web not in (1, 2, 3):
            is_web = 3
        # Hunter open API accepts 10 / 50 / 100 rows per page; snap to the nearest allowed value.
        page_size = 10
        for allowed in HUNTER_PAGE_SIZES:
            if size >= allowed:
                page_size = allowed
        field_list = [item.strip() for item in fields.split(",") if item.strip()]
        field_list = [item for item in field_list if item and all(ch.isalnum() or ch in "._-" for ch in item)][:60]
        if not field_list:
            field_list = [item.strip() for item in HUNTER_DEFAULT_FIELDS.split(",")]
        now = datetime.now(timezone.utc)
        notes = []
        last_message = ""
        for _ in range(10):
            params = {
                "api-key": key,
                "search": base64.urlsafe_b64encode(query.encode("utf-8")).decode("ascii"),
                "page": page,
                "page_size": page_size,
                "is_web": is_web,
                "start_time": (now - timedelta(days=29)).strftime("%Y-%m-%d"),
                "end_time": now.strftime("%Y-%m-%d"),
                "fields": ",".join(field_list),
            }
            url = endpoint + ("&" if "?" in endpoint else "?") + urllib.parse.urlencode(params)
            status, body = _request(url, "GET", None, None, timeout=25)
            if status != 200 or not isinstance(body, dict):
                return {"ok": False, "status": status, "error": _error_message(body, "Hunter 查询失败 (HTTP %s)" % status)}
            code = str(body.get("code"))
            if code in ("200", "0"):
                break
            message = _error_message(body, "Hunter 返回错误 (code %s)" % code)
            # Drop return fields this account has no permission for / unknown fields, then retry.
            match = re.search(r"(?:字段|无)\s*[“”\"'‘’]+\s*([A-Za-z0-9_.]+)\s*[“”\"'‘’]+\s*(?:字段权限|无效)", message)
            if not match:
                match = re.search(r"字段\s*([A-Za-z0-9_.]+)\s*无效", message)
            if match and match.group(1) in field_list and len(field_list) > 1:
                removed = match.group(1)
                field_list = [item for item in field_list if item != removed]
                notes.append(removed)
                time.sleep(1.2)
                continue
            if code == "40204" or "积分余额" in message:
                suffix = "（已自动跳过无权限/无效字段：%s）" % "、".join(notes) if notes else ""
                return {
                    "ok": False,
                    "status": 402,
                    "error": "Hunter（鹰图）账号权益积分余额为 0，API 查询暂不可用：请先到鹰图个人中心充值或获取积分后再查询%s" % suffix,
                }
            if code == "429" or "频繁" in message or "太多" in message:
                return {"ok": False, "status": 429, "error": "Hunter 请求过于频繁，请稍后再试（可减少返回字段或降低查询频率）"}
            if code in ("401", "403") or any(word in message.lower() for word in ("key", "auth", "unauthorized", "登录", "认证", "鉴权")):
                message = "Hunter 鉴权失败，请检查 API Key：%s" % message
            return {"ok": False, "status": 400, "error": message}
        else:
            return {"ok": False, "status": 400, "error": last_message or "Hunter 查询失败（返回字段均无权限）"}
        payload = body.get("data") if isinstance(body.get("data"), dict) else {}
        rows = payload.get("arr")
        if not isinstance(rows, list):
            rows = payload.get("lists")
        if not isinstance(rows, list):
            rows = []
        try:
            total = int(payload.get("total") or 0)
        except Exception:
            total = 0
        projected = []
        for row in rows:
            if not isinstance(row, dict):
                continue
            item = {}
            for field in field_list:
                if field in row:
                    item[field] = row.get(field)
            projected.append(item if item else row)
        data_payload = {
            "provider": "hunter",
            "query": query,
            "size": page_size,
            "page": page,
            "total": total,
            "fields": field_list,
            "results_count": len(projected),
            "results": projected,
        }
        if notes:
            data_payload["warning"] = "已自动跳过当前账号无权限/无效的返回字段：%s" % "、".join(notes)
        return {"ok": True, "data": data_payload}
    except Exception as exc:
        return {"ok": False, "error": "Hunter 查询失败: %s" % str(exc)[:160]}


# --------------------------------------------------------------------------- shared proxy (FOFA / ZoomEye / Shodan)


def _proxy_search(ctx, provider, query, size, page, fields, full):
    field_list = [item.strip() for item in fields.split(",") if item.strip()]
    last_error = ""
    for _ in range(8):
        current_fields = ",".join(field_list) if provider == "fofa" else fields
        payload = {
            "provider": provider,
            "query": query,
            "size": size,
            "page": page,
            "fields": current_fields,
            "full": full,
        }
        status, body = _authed(ctx, "/api/fofa/search", "POST", payload, timeout=25)
        if status == 200 and isinstance(body, dict) and "results" in body:
            return {"ok": True, "data": body}
        message = _error_message(body, "引擎查询失败 (HTTP %s)" % status)
        if provider == "fofa":
            # "[820001] 没有权限搜索province字段" -> drop that field and retry with the rest.
            match = re.search(r"没有权限搜索\s*([A-Za-z0-9_.]+)\s*字段", message)
            if match and match.group(1) in field_list:
                field_list = [item for item in field_list if item != match.group(1)]
                continue
            if "[820031]" in message:
                message = "FOFA 返回 [820031] F点余额不足：账号 F 点不足，请先到 FOFA 个人中心获取或充值 F 点后再查询"
            elif "[820001]" in message or "权限" in message:
                message = "FOFA 返回权限不足：%s（可在引擎配置中调整返回字段或升级账号权限）" % message
        last_error = message
        return {
            "ok": False,
            "status": status,
            "error": message,
            "need": body.get("need") if isinstance(body, dict) else None,
        }
    return {"ok": False, "status": 502, "error": last_error or "引擎查询失败"}


async def engine_search(ctx, request):
    """Dispatch one engine query; the engine payload is returned inside ``data``."""
    try:
        data = await _read_json(request)
        provider = str(data.get("provider") or "").strip().lower()
        if provider not in PROVIDERS:
            return {"ok": False, "error": "不支持的测绘引擎"}
        query = str(data.get("query") or "").strip()
        if not query:
            return {"ok": False, "error": "请输入查询语法"}
        if len(query) > 2000:
            return {"ok": False, "error": "查询语法过长（最多 2000 字符）"}
        try:
            size = int(data.get("size") or 10)
        except Exception:
            size = 10
        size = max(1, min(MAX_RESULT_SIZE.get(provider, 100), size))
        try:
            page = int(data.get("page") or 1)
        except Exception:
            page = 1
        page = max(1, min(100, page))
        fields = str(data.get("fields") or "").strip()[:1600]
        full = bool(data.get("full"))
        if provider == "hunter":
            return _hunter_search(ctx, query, size, page, fields, data.get("is_web"))
        if provider == "zoomeye":
            direct = _zoomeye_search(ctx, query, size, page, fields, full)
            if direct is not None:
                return direct
            return _proxy_search(ctx, provider, query, size, page, fields, full)
        if provider == "quake":
            direct = _quake_search(ctx, query, size, page, fields, full)
            if direct is not None:
                return direct
            # No dedicated Quake key: fall back to the shared proxy (latest=true avoids q2001 there).
            return _proxy_search(ctx, provider, query, size, page, fields, True)
        return _proxy_search(ctx, provider, query, size, page, fields, full)
    except Exception as exc:
        return {"ok": False, "error": "引擎查询失败: %s" % str(exc)[:160]}


# --------------------------------------------------------------------------- natural-language parsing


def _fofa_to_hunter_query(query):
    mappings = (
        (r"(?<![A-Za-z0-9_.-])title\s*=", "web.title="),
        (r"(?<![A-Za-z0-9_.-])body\s*=", "web.body="),
        (r"(?<![A-Za-z0-9_.-])header\s*=", "web.header="),
        (r"(?<![A-Za-z0-9_.-])server\s*=", "web.server="),
        (r"(?<![A-Za-z0-9_.-])app\s*=", "app.name="),
    )
    out = query
    for pattern, replacement in mappings:
        out = re.sub(pattern, replacement, out)
    return out


async def engine_parse(ctx, request):
    """Turn a natural-language request into engine query syntax via the engine's LLM parser."""
    try:
        data = await _read_json(request)
        provider = str(data.get("provider") or "").strip().lower()
        if provider not in PROVIDERS:
            return {"ok": False, "error": "不支持的测绘引擎"}
        text = str(data.get("text") or "").strip()
        if not text:
            return {"ok": False, "error": "请输入自然语言描述"}
        if len(text) > 1000:
            return {"ok": False, "error": "描述过长（最多 1000 字符）"}
        # The shared LLM parser covers FOFA / ZoomEye / Quake / Shodan; Hunter reuses the FOFA DSL and rewrites fields.
        parse_provider = "fofa" if provider == "hunter" else provider
        status, body = _authed(ctx, "/api/fofa/parse", "POST", {"provider": parse_provider, "text": text}, timeout=25)
        if status != 200 or not isinstance(body, dict) or not body.get("query"):
            return {"ok": False, "status": status, "error": _error_message(body, "AI 解析失败 (HTTP %s)" % status)}
        query = str(body.get("query"))
        explanation = str(body.get("explanation") or "")
        warnings = body.get("warnings") or []
        if not isinstance(warnings, list):
            warnings = [str(warnings)]
        if provider == "hunter":
            query = _fofa_to_hunter_query(query)
            note = "已按 Hunter（鹰图）字段改写：title→web.title、body→web.body、header→web.header、app→app.name。"
            explanation = (note + (" " + explanation if explanation else ""))[:800]
        return {"ok": True, "data": {"query": query, "explanation": explanation, "warnings": warnings}}
    except Exception as exc:
        return {"ok": False, "error": "AI 解析失败: %s" % str(exc)[:160]}
