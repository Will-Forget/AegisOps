"""Opt-in, admin-only local alert inbox. No workflow execution or external forwarding."""

import asyncio
import contextlib
import hashlib
import ipaddress
import json
import logging
import re
import shlex
import sqlite3
import time
from collections import Counter
from contextlib import closing
from datetime import datetime
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, model_validator
from aegisops.config.config import get_user_plugins_root
from aegisops.server.auth import require_admin

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api/review/syslog", dependencies=[Depends(require_admin)])
LIMIT = 8192
KEEP = 50000


class Settings(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    enabled: bool = False
    transport: Literal["udp", "tcp"] = "udp"
    host: str = Field("127.0.0.1", max_length=45)
    port: int = Field(1514, ge=1024, le=65535)
    allowed: list[str] = Field(default_factory=lambda: ["127.0.0.1/32"], min_length=1, max_length=32)
    vendor: str = Field("", max_length=48)

    @model_validator(mode="after")
    def validate_network(self):
        addr = ipaddress.ip_address(self.host)
        if not addr.is_private or addr.is_multicast or addr.is_unspecified:
            raise ValueError("请选择本机回环或内网地址")
        for val in self.allowed:
            net = ipaddress.ip_network(val, strict=True)
            if net.version != addr.version or net.prefixlen == 0:
                raise ValueError("请填写有效的同协议族来源地址或网段")
        return self


def parse(line, peer, received, default_vendor):
    from aegisops.ingest.syslog.parser import parse_syslog

    part = parse_syslog(line.decode("utf-8", "replace").strip())
    msg = part.get("message", "").strip().lstrip("\ufeff")
    fields = {}
    if msg.startswith("{"):
        try:
            fields = json.loads(msg)
        except ValueError:
            pass
    elif "=" in msg:
        try:
            fields = dict(token.split("=", 1) for token in shlex.split(msg) if "=" in token)
        except ValueError:
            pass
    if not isinstance(fields, dict):
        fields = {}
    fields = {k.lower(): str(v).strip() for k, v in fields.items() if isinstance(v, (str, int, float))}

    def pick(*names, default=""):
        return next((fields[k] for k in names if fields.get(k)), default)[:120]

    def ip(*names):
        try:
            return str(ipaddress.ip_address(pick(*names)))
        except ValueError:
            return ""

    src = ip("src_ip", "srcip", "src", "source_ip", "attacker_ip")
    dst = ip("dst_ip", "dstip", "dst", "destination_ip")
    vendor = pick("vendor", "device_vendor", "manufacturer", default=default_vendor)
    device = pick("device_name", "devname", "hostname", "device", default=part.get("hostname") or peer)
    kind = pick("threat_type", "category", "type", "event_type", default=part.get("app_name") or "Syslog")
    title = pick("threat_name", "alert", "event_name", "signature", "rule", "name", "event", "title", default=kind)
    level = pick("severity", "level", "risk").lower()
    pri = part.get("severity", 6) if part.get("format") not in ("unparsed", "empty") else 6
    if level.isdigit() and len(level) == 1:
        pri = int(level)
    severity = {
        "critical": "critical",
        "严重": "critical",
        "emerg": "critical",
        "alert": "critical",
        "high": "high",
        "error": "high",
        "高危": "high",
        "warning": "medium",
        "medium": "medium",
        "中危": "medium",
        "low": "low",
        "低危": "low",
        "info": "low",
    }.get(level, "critical" if pri <= 2 else "high" if pri == 3 else "medium" if pri == 4 else "low")
    stamp = received
    try:
        dt = datetime.fromisoformat(part["timestamp"])
        stamp = int(dt.timestamp())
        if part["format"] == "rfc3164" and stamp > received + 86400:
            stamp = int(dt.replace(year=dt.year - 1).timestamp())
    except (ValueError, KeyError, OverflowError, OSError, TypeError):
        pass
    if stamp > received + 300 or stamp <= 0:
        stamp = received
    return (stamp, peer, vendor, device, src, dst, kind, title, severity)


class Inbox:
    def __init__(self, root: Path):
        self.root = root
        self.settings = Settings()
        self.listener = None
        self.task = None
        self.clients = set()
        self.lock = asyncio.Lock()
        self.error = ""
        self.written = 0
        self.dropped = 0
        self.last = None

    def db(self):
        self.root.mkdir(mode=0o700, parents=True, exist_ok=True)
        c = sqlite3.connect(self.root / "events.db", timeout=4)
        c.row_factory = sqlite3.Row
        c.execute(
            "CREATE TABLE IF NOT EXISTS alerts(ts INTEGER,peer TEXT,vendor TEXT,device TEXT,src TEXT,dst TEXT,kind TEXT,title TEXT,severity TEXT)"
        )
        c.execute("CREATE INDEX IF NOT EXISTS by_time ON alerts(ts)")
        return c

    def flush(self, batch):
        rows = []
        for args in batch:
            try:
                rows.append(parse(*args))
            except (ValueError, TypeError, RecursionError, IndexError, OverflowError, KeyError):
                continue
        with closing(self.db()) as c, c:
            c.executemany("INSERT INTO alerts VALUES(?,?,?,?,?,?,?,?,?)", rows)
            c.execute("DELETE FROM alerts WHERE rowid <= (SELECT max(rowid) FROM alerts)-?", (KEEP,))
        return len(rows)

    async def worker(self, queue):
        while True:
            first = await queue.get()
            if first is None:
                return
            batch = [first]
            await asyncio.sleep(0.08)
            while len(batch) < 200 and not queue.empty():
                batch.append(queue.get_nowait())
            try:
                n = await asyncio.to_thread(self.flush, batch)
                self.written += n
                self.dropped += len(batch) - n
                if n:
                    self.last = int(time.time())
                self.error = ""
            except Exception:
                self.error = "Syslog 写入失败，请检查数据目录"
                self.dropped += len(batch)
                log.exception("syslog batch failed")
            finally:
                for _ in batch:
                    queue.task_done()

    async def start(self, cfg):
        if not cfg.enabled:
            return
        nets = [ipaddress.ip_network(x) for x in cfg.allowed]
        queue = asyncio.Queue(1024)
        self.queue = queue

        def accepted(peer):
            return any(ipaddress.ip_address(peer) in net for net in nets)

        def enqueue(data, peer):
            if self.queue is not queue or queue.full() or len(data) > LIMIT or not data.strip():
                self.dropped += 1
                return
            queue.put_nowait((data, peer, int(time.time()), cfg.vendor))

        class Datagram(asyncio.DatagramProtocol):
            def datagram_received(_, data, addr):
                if accepted(addr[0]):
                    enqueue(data, addr[0])
                else:
                    self.dropped += 1

        async def client(reader, writer):
            try:
                peer = writer.get_extra_info("peername")[0]
                if self.queue is not queue or len(self.clients) >= 32 or not accepted(peer):
                    self.dropped += 1
                    return
                self.clients.add(writer)
                while line := await asyncio.wait_for(reader.readline(), 90):
                    enqueue(line.rstrip(b"\r\n"), peer)
            except (ConnectionError, ValueError, asyncio.TimeoutError):
                pass
            finally:
                self.clients.discard(writer)
                writer.close()

        if cfg.transport == "udp":
            self.listener, _ = await asyncio.get_running_loop().create_datagram_endpoint(
                Datagram, local_addr=(cfg.host, cfg.port)
            )
        else:
            self.listener = await asyncio.start_server(client, cfg.host, cfg.port, limit=LIMIT)
        self.task = asyncio.create_task(self.worker(queue))

    async def stop(self):
        if self.listener is not None:
            self.listener.close()
            if isinstance(self.listener, asyncio.Server):
                await self.listener.wait_closed()
            self.listener = None
        for writer in tuple(self.clients):
            writer.close()
        if self.task:
            old_queue, self.queue = self.queue, None
            await old_queue.join()
            old_queue.put_nowait(None)
            await self.task
            self.task = None

    @property
    def path(self):
        return self.root / "listener.json"

    def save(self, cfg):
        self.root.mkdir(mode=0o700, parents=True, exist_ok=True)
        tmp = self.path.with_suffix(".tmp")
        tmp.write_text(cfg.model_dump_json(), encoding="utf8")
        tmp.replace(self.path)

    async def configure(self, cfg):
        async with self.lock:
            old = self.settings
            await self.stop()
            try:
                await self.start(cfg)
                await asyncio.to_thread(self.save, cfg)
            except OSError as e:
                await self.stop()
                try:
                    await self.start(old)
                except OSError:
                    self.error = "原监听无法恢复，请检查端口"
                raise HTTPException(409, "无法启用或保存配置，请检查本机地址、端口占用和目录权限") from e
            self.settings = cfg
            self.error = ""

    def query(self, start, end):
        counts = [0] * 13
        grouped = {}
        names = Counter()
        addresses = set()
        total = 0
        with closing(self.db()) as c:
            for r in c.execute("SELECT * FROM alerts WHERE ts BETWEEN ? AND ? ORDER BY ts DESC", (start, end)):
                ts = r["ts"]
                counts[min(12, (ts - start) * 13 // (end - start))] += 1
                total += 1
                names[r["title"]] += 1
                if r["src"]:
                    addresses.add(r["src"])
                key = tuple(r[k] for k in ("peer", "vendor", "device", "src", "dst", "kind", "title", "severity"))
                if key not in grouped:
                    grouped[key] = dict(
                        row_key="syslog:" + hashlib.sha256(json.dumps(key).encode()).hexdigest(),
                        ip=r["src"] or "—",
                        src_ip=r["src"],
                        dst_ip=r["dst"],
                        threat_type=r["kind"],
                        threat_name=r["title"],
                        severity=r["severity"],
                        count=0,
                        last_time=ts,
                        ai_status="none",
                        _source_device={"name": r["device"], "vendor": r["vendor"], "adapter": "syslog"},
                        syslog_peer=r["peer"],
                    )
                grouped[key]["count"] += 1
                grouped[key]["first_time"] = ts
        ticks = [start + ((end - start) * i + 12) // 13 for i in range(13)]
        labels = [
            time.strftime("%m-%d %H:%M" if end - start >= 86400 else "%H:%M:%S", time.localtime(t)) for t in ticks
        ]
        return dict(
            ok=True,
            data={
                "tdp": dict(
                    rows=list(grouped.values())[:1000],
                    source_count=len(addresses),
                    start_time=start,
                    end_time=end,
                    event_total=total,
                )
            },
            pagination={"total": len(grouped)},
            trend=dict(tdp=counts, total=counts, labels=labels, threats=names.most_common()),
            fetched_at=int(time.time()),
        )


inbox: Inbox | None = None


@contextlib.asynccontextmanager
async def lifespan():
    global inbox
    inbox = Inbox(get_user_plugins_root().parent / "data" / "review-syslog")
    try:
        if inbox.path.exists():
            try:
                inbox.settings = Settings.model_validate_json(inbox.path.read_text(encoding="utf8"))
                await inbox.start(inbox.settings)
            except (OSError, ValueError):
                inbox.error = "监听启动失败，请检查配置与端口"
        yield
    finally:
        await inbox.stop()
        inbox = None


def current():
    if inbox is None:
        raise HTTPException(503, "Syslog 未就绪")
    return inbox


@router.get("/settings")
async def settings():
    obj = current()
    return dict(
        **obj.settings.model_dump(),
        running=obj.listener is not None,
        received=obj.written,
        dropped=obj.dropped,
        last=obj.last,
        error=obj.error,
    )


@router.put("/settings")
async def configure(cfg: Settings):
    await current().configure(cfg)
    return await settings()


@router.get("/dashboard")
async def dashboard(
    start_time: int | None = Query(None, ge=1, le=253402300799),
    end_time: int | None = Query(None, ge=1, le=253402300799),
    minutes: int = Query(120, ge=1, le=10080),
):
    end = end_time or int(time.time())
    start = start_time or end - minutes * 60
    if start >= end:
        raise HTTPException(422, "请选择有效的时间范围")
    return await asyncio.to_thread(current().query, start, end)
