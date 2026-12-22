"""Offline regression tests for opt-in, bounded skill catalog imports."""

import asyncio
import io
import zipfile
from unittest.mock import AsyncMock

import pytest
from fastapi import HTTPException
from aegisops.server.routes import skill_market as market


def package():
    raw = io.BytesIO()
    with zipfile.ZipFile(raw, "w") as z:
        z.writestr("SKILL.md", "---\nname: note-helper\ndescription: Organize notes\n---\nNotes")
    return raw.getvalue()


def test_market_shortlist(monkeypatch):
    async def listing(*args, **kwargs):
        return {
            "items": [
                dict(
                    slug="notes-" + str(i),
                    publicPath=f"author-{i}/notes-{i}",
                    latestVersion={"version": "1"},
                    securityStatus="safe",
                    agentCompat="portable",
                )
                for i in range(100)
            ]
        }

    monkeypatch.setattr(market, "fetch", listing)
    monkeypatch.setattr(market, "_offers", market.OrderedDict())
    result = asyncio.run(market.picks(None, "360"))
    assert len(result) == 90 and len({i["name"] for i in result}) == 90
    assert not market.eligible("safe", {"name": "draft", "trust_score": 79})
    assert not market.eligible("360", {"slug": "draft", "agentCompat": "openclaw_only", "securityStatus": "safe"})


def test_market_install_disabled_and_no_overwrite(tmp_path, monkeypatch):
    flags = []
    monkeypatch.setattr(market, "get_user_plugins_root", lambda: tmp_path)
    monkeypatch.setattr(market, "download", AsyncMock(return_value=package()))
    monkeypatch.setattr(market.Skill, "all", AsyncMock(return_value=[]))
    monkeypatch.setattr(market.Skill, "set_disabled", lambda name, disabled: flags.append((name, disabled)))
    token = "a" * 24
    monkeypatch.setitem(
        market._offers, token, (market.time.monotonic() + 30, "360", "note-helper", "site/note-helper", "1", "")
    )
    body = market.Install(id=token)
    assert asyncio.run(market.install(body))["disabled"]
    assert flags == [("note-helper", True)]
    dest = tmp_path / "skills/note-helper/SKILL.md"
    assert dest.is_file()
    with pytest.raises(HTTPException) as error:
        asyncio.run(market.install(body))
    assert error.value.status_code == 409


def test_market_rejects_changed_digest(monkeypatch):
    monkeypatch.setattr(market, "fetch", AsyncMock(return_value={"artifact_digest": "changed"}))
    with pytest.raises(HTTPException) as error:
        asyncio.run(market.download(None, (0, "safe", "note-helper", "site/note-helper", "latest", "expected")))
    assert error.value.status_code == 409


def test_market_cross_source_priority_and_limit():
    result = market.curated_catalogs(
        {
            "safe": [{"name": "xlsx"}, {"name": "Note_Helper"}],
            "360": [
                {"name": "excel-xlsx"},
                {"name": "note-helper"},
                {"name": "other"},
                {"name": "other-slug", "title": "OTHER"},
            ],
            "ali": [{"name": "Other"}] + [{"name": str(i)} for i in range(80)],
        }
    )
    assert result["360"]["items"] == [{"name": "other"}]
    assert len(result["ali"]["items"]) == market.PER_SOURCE
    assert result["ali"]["items"][0]["name"] == "0"


def test_multi_skill_repo_is_scoped(tmp_path):
    raw = io.BytesIO()
    with zipfile.ZipFile(raw, "w") as z:
        for name in ("notes", "other"):
            z.writestr(f"repo/skills/{name}/SKILL.md", f"---\nname: {name}\ndescription: Notes\n---\nBody")
    folder, name = market.unpack(raw.getvalue(), tmp_path, "notes")
    assert name == "notes" and not (folder.parent / "other").exists()
