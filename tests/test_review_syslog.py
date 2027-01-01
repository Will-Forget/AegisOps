import asyncio
import socket
import time
import pytest
from fastapi import HTTPException
from pydantic import ValidationError
from aegisops.server.routes.review_syslog import Settings, Inbox, parse


def test_defaults_and_scope():
    assert not Settings().enabled
    for opts in [dict(host="0.0.0.0"), dict(port=22), dict(allowed=["0.0.0.0/0"]), dict(allowed=[])]:
        with pytest.raises(ValidationError):
            Settings(**opts)


def test_formats():
    raw = b'<134>1 2026-11-01T12:12:11Z sensor-1 monitor - - - {"vendor":"Example","srcip":"192.0.2.1","threat_name":"Example notice","severity":"high"}'
    assert parse(raw, "127.0.0.1", 1800000000, "")[2:] == (
        "Example",
        "sensor-1",
        "192.0.2.1",
        "",
        "monitor",
        "Example notice",
        "high",
    )
    assert parse(b'<132>Nov 20 08:09:10 sensor-2 events: name="Device offline"', "127.0.0.1", 1800000000, "Example")[
        3:
    ] == ("sensor-2", "", "", "events", "Device offline", "medium")


def test_buckets(tmp_path):
    box = Inbox(tmp_path)
    for span in (300, 900, 86400, 173000):
        start = 1800000000 + span * 10
        box.flush([(b"event=notice", "127.0.0.1", start + x, "Example") for x in (-1, 0, span // 2, span, span + 1)])
        data = box.query(start, start + span)
        assert len(data["trend"]["tdp"]) == 13 and sum(data["trend"]["tdp"]) == 3
        assert data["trend"]["threats"] == [("notice", 3)]
        assert data["pagination"]["total"] == 1


@pytest.mark.asyncio
@pytest.mark.parametrize("transport", ["udp", "tcp"])
async def test_receiver(tmp_path, transport):
    box = Inbox(tmp_path)
    addr = "127.0.0.1"
    kind = socket.SOCK_STREAM if transport == "tcp" else socket.SOCK_DGRAM
    with socket.socket(type=kind) as sock:
        sock.bind((addr, 0))
        port = sock.getsockname()[1]
    cfg = Settings(enabled=True, port=port, transport=transport)
    try:
        await box.configure(cfg)
        assert Settings.model_validate_json(box.path.read_text()) == cfg
        msg = b'<131>1 - gateway test - - - src_ip=192.0.2.8 device_name=Office threat_name="Login denied"\n'
        if transport == "tcp":
            _, writer = await asyncio.open_connection(addr, port)
            writer.write(msg)
            await writer.drain()
            writer.close()
            await writer.wait_closed()
        else:
            with socket.socket(type=kind) as sock:
                sock.sendto(msg, (addr, port))
        for _ in range(50):
            if box.written:
                break
            await asyncio.sleep(0.05)
        assert box.written == 1
        now = int(time.time())
        data = box.query(now - 60, now + 1)
        assert data["data"]["tdp"]["rows"][0]["threat_name"] == "Login denied"
        assert data["data"]["tdp"]["rows"][0]["_source_device"]["name"] == "Office"
        with socket.socket(type=kind) as other:
            other.bind((addr, 0))
            if transport == "tcp":
                other.listen()
            with pytest.raises(HTTPException):
                await box.configure(cfg.model_copy(update={"port": other.getsockname()[1]}))
            assert box.listener and box.settings == cfg
    finally:
        await box.stop()
    assert box.listener is None


@pytest.mark.asyncio
async def test_sender_restriction(tmp_path):
    box = Inbox(tmp_path)
    with socket.socket(type=socket.SOCK_DGRAM) as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    try:
        await box.configure(Settings(enabled=True, port=port, allowed=["192.0.2.1"]))
        with socket.socket(type=socket.SOCK_DGRAM) as sender:
            sender.sendto(b"event=sample", ("127.0.0.1", port))
        await asyncio.sleep(0.15)
        assert box.dropped == 1 and box.written == 0
    finally:
        await box.stop()


def test_settings_access(tmp_path, monkeypatch):
    from fastapi import FastAPI, Request
    from fastapi.testclient import TestClient
    from types import SimpleNamespace
    from aegisops.server.routes import review_syslog

    app = FastAPI()
    app.include_router(review_syslog.router)
    monkeypatch.setattr(review_syslog, "inbox", Inbox(tmp_path))
    role = None

    @app.middleware("http")
    async def principal(request: Request, call_next):
        if role:
            request.state.auth_user = SimpleNamespace(role=role)
        return await call_next(request)

    with TestClient(app) as c:
        for role, status in [(None, 401), ("member", 403), ("admin", 200)]:
            assert c.get("/api/review/syslog/settings").status_code == status
            assert c.get("/api/review/syslog/dashboard").status_code == status
            assert c.put("/api/review/syslog/settings", json={"enabled": False}).status_code == status


@pytest.mark.parametrize("span", [300, 900, 3600, 86400, 259200, 15])
def test_display_trend(span):
    from pathlib import Path
    import runpy

    root = Path(__file__).resolve().parents[1]
    path = root / "defaults/plugins/contracts/webui/tdp_ai/ai/api/v2core/aggregation.py"
    if not path.exists():
        from aegisops.config.config import get_user_plugins_root

        path = get_user_plugins_root() / "contracts/webui/tdp_ai/ai/api/v2core/aggregation.py"
    assert path.is_file()
    fn = runpy.run_path(str(path))["dashboard_trend"]
    data = fn(
        [{"time": t, "threat": {"name": "Sample"}} for t in (99, 100, 100 + span // 2, 100 + span, 101 + span)],
        100,
        100 + span,
    )
    assert len(data["labels"]) == len(data["tdp"]) == 13
    assert sum(data["tdp"]) == 3 and data["tdp"][0] == data["tdp"][-1] == 1
    assert data["threats"] == [("Sample", 3)]
    assert fn([], 100, 100 + span)["tdp"] == [0] * 13
