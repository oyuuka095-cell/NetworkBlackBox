import asyncio
import csv
import fcntl
import io
import json
import logging
import os
import secrets
import threading
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Request, Response, WebSocket
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.security import APIKeyCookie, HTTPBearer
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import endpoints
from .rules import DEVICES, ROOT, baseline, changes, digest, normalize
from .runner import RUNTIME
from .service import WAKE, enqueue, poll, read_backup, work
from .store import database, event, init, now, rows


@asynccontextmanager
async def lifespan(app):
    RUNTIME.mkdir(mode=0o700, parents=True, exist_ok=True)
    os.chmod(RUNTIME, 0o700)
    with (RUNTIME / "worker.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        token_path = RUNTIME / "operator.token"
        if not token_path.exists():
            with os.fdopen(os.open(token_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as stream:
                stream.write(secrets.token_urlsafe(36) + "\n")
        app.state.token = token_path.read_text().strip()
        if len(app.state.token) < 32 or token_path.stat().st_mode & 0o077:
            raise RuntimeError("Operator token must be private and at least 32 characters")
        init()
        with database() as connection:
            for job in rows(connection.execute(
                "SELECT * FROM jobs WHERE status='running' OR (status='queued' AND kind='recover')"
            )):
                connection.execute("UPDATE jobs SET status='interrupted',finished=? WHERE id=?", (now(), job["id"]))
                event(connection, job["device"], "Job interrupted", {"job": job["id"]}, job["incident"])
        try:
            app.state.endpoint_addresses = endpoints.addresses()
        except (OSError, ValueError):
            logging.exception("Endpoint monitoring disabled. Verify inventory/endpoints.json.")
            app.state.endpoint_addresses = {}
        stop = threading.Event()
        workers = ((work, (stop,)), (poll, (stop,)),
                   (endpoints.monitor_icmp, (stop, app.state.endpoint_addresses)),
                   (endpoints.monitor_ports, (stop, app.state.endpoint_addresses)))
        threads = [threading.Thread(target=target, args=args, daemon=True) for target, args in workers]
        for thread in threads:
            thread.start()
        try:
            yield
        finally:
            stop.set()
            WAKE.set()
            for thread in threads:
                await asyncio.to_thread(thread.join)


app = FastAPI(title="Network Black Box", lifespan=lifespan, docs_url=None, redoc_url=None,
              openapi_url=None)


class Login(BaseModel):
    token: str = Field(min_length=1, max_length=128)


class Action(BaseModel):
    action: Literal["acknowledge", "resolve", "approve", "verify", "verify_manual", "record_onset"]
    note: str = Field(default="", max_length=2000)
    evidence_hash: str = ""
    observed_at: datetime | None = None


class Job(BaseModel):
    kind: Literal["collect", "backup"]
    device: str


class PollSettings(BaseModel):
    poll_seconds: int = Field(ge=0, le=86400)


def authorized(connection):
    candidate = connection.headers.get("authorization", "").removeprefix("Bearer ")
    candidate = candidate or connection.cookies.get("nbb_session", "")
    return secrets.compare_digest(candidate.encode(), app.state.token.encode())


def auth(
    request: Request,
    _bearer=Depends(HTTPBearer(auto_error=False)),
    _session=Depends(APIKeyCookie(name="nbb_session", auto_error=False)),
):
    if not authorized(request):
        raise HTTPException(401, "Operator authentication required")


@app.get("/health", include_in_schema=False)
def health():
    return {"status": "ok"}


@app.get("/docs", include_in_schema=False)
def api_docs(request: Request):
    if not authorized(request):
        return HTMLResponse(
            "<h1>Operator sign-in required</h1>"
            "<p>Sign in to the Network Black Box dashboard on this host, then reload this page.</p>",
            status_code=401,
        )
    return get_swagger_ui_html(
        openapi_url="/api/schema",
        title="Network Black Box API",
        swagger_js_url="/docs-assets/swagger-ui-bundle.js",
        swagger_css_url="/docs-assets/swagger-ui.css",
        swagger_favicon_url="/docs-assets/favicon-32x32.png",
        swagger_ui_parameters={"validatorUrl": None},
    )


def device_check(device):
    if device not in DEVICES:
        raise HTTPException(404, "Unknown managed device")


@app.post("/api/session")
def login(body: Login, response: Response, request: Request):
    if not secrets.compare_digest(body.token.encode(), app.state.token.encode()):
        raise HTTPException(401, "Invalid operator token")
    response.set_cookie("nbb_session", app.state.token, httponly=True, samesite="strict",
                        secure=request.url.scheme == "https", max_age=43200)
    return {"ok": True}


@app.delete("/api/session")
def logout(response: Response):
    response.delete_cookie("nbb_session")
    return {"ok": True}


def interval(connection):
    row = connection.execute("SELECT value FROM settings WHERE key='poll_seconds'").fetchone()
    return int(row[0]) if row else 0


@app.get("/api/state", dependencies=[Depends(auth)])
def state():
    with database() as connection:
        observed = {row["device"]: row for row in rows(connection.execute("SELECT * FROM observations"))}
        devices = [{"device": device, "ip": ip, "role": role,
                    **observed.get(device, {"state": "unknown", "observed": None, "data": {}})}
                   for device, (ip, role) in DEVICES.items()]
        incidents = rows(connection.execute("SELECT * FROM incidents ORDER BY id DESC"))
        for incident in incidents:
            incident["evidence_hash"] = digest(json.dumps(incident["evidence"]).encode())
        jobs = rows(connection.execute("""
            SELECT id,device,kind,status,created,started,finished,incident FROM jobs ORDER BY id DESC LIMIT 100
        """))
        backups = rows(connection.execute("""
            SELECT id,device,created,sha256,reason FROM backups ORDER BY id DESC
        """))
        events = rows(connection.execute("SELECT * FROM timeline ORDER BY id DESC LIMIT 12"))
        return {"devices": devices, "incidents": incidents, "jobs": jobs, "backups": backups,
                "events": events, "poll_seconds": interval(connection),
                "endpoints": endpoints.snapshot(connection, app.state.endpoint_addresses)}


@app.get("/api/schema", dependencies=[Depends(auth)])
def openapi():
    return app.openapi()


@app.post("/api/jobs", dependencies=[Depends(auth)], status_code=202)
def new_job(body: Job):
    if body.device != "all":
        device_check(body.device)
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        ids = []
        for device in DEVICES if body.device == "all" else (body.device,):
            pending = connection.execute("SELECT id FROM jobs WHERE device=? AND kind=? AND status IN ('queued','running')",
                                         (device, body.kind)).fetchone()
            ids.append(pending["id"] if pending else enqueue(connection, device, body.kind))
    WAKE.set()
    return {"jobs": ids}


@app.get("/api/jobs/{job}", dependencies=[Depends(auth)])
def job_details(job: int):
    with database() as connection:
        records = rows(connection.execute("SELECT * FROM jobs WHERE id=?", (job,)))
        progress = rows(connection.execute("SELECT time,phase,detail FROM job_events WHERE job=? ORDER BY id", (job,)))
    if not records:
        raise HTTPException(404, "Job not found")
    return {**records[0], "progress": progress}


@app.post("/api/settings", dependencies=[Depends(auth)])
def settings(body: PollSettings):
    if 0 < body.poll_seconds < 300:
        raise HTTPException(422, "Polling interval must be at least 300 seconds, or 0 to disable")
    with database() as connection:
        connection.execute("INSERT OR REPLACE INTO settings VALUES('poll_seconds',?)", (str(body.poll_seconds),))
        event(connection, None, "Polling updated", {"seconds": body.poll_seconds})
    return body


@app.post("/api/incidents/{incident}/actions", dependencies=[Depends(auth)])
def incident_action(incident: int, body: Action):
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        records = rows(connection.execute("SELECT * FROM incidents WHERE id=?", (incident,)))
        if not records:
            raise HTTPException(404, "Incident not found")
        item = records[0]
        device, severity = item["device"], item["severity"]
        if body.action == "record_onset":
            if (not body.note.strip() or not body.observed_at or not body.observed_at.tzinfo
                    or body.observed_at > datetime.fromisoformat(item["opened"])):
                raise HTTPException(422, "Provide independent onset evidence and a timestamp at or before detection")
            onset = body.observed_at.astimezone(timezone.utc).isoformat()
            connection.execute("INSERT OR REPLACE INTO incident_onsets VALUES(?,?,?)",
                               (incident, onset, body.note))
            event(connection, device, "Independent onset recorded", {"time": onset, "note": body.note},
                  incident, severity)
            return {"ok": True}
        if item["status"] == "resolved":
            raise HTTPException(409, "Incident is already resolved")
        if body.action == "acknowledge" and item["status"] == "open":
            connection.execute("UPDATE incidents SET status='acknowledged' WHERE id=?", (incident,))
            event(connection, device, "Acknowledged", {"note": body.note}, incident, severity)
        elif body.action == "approve":
            details = item["evidence"]
            if not details.get("action") or item["status"] == "verifying":
                raise HTTPException(409, "This incident has no eligible recovery action")
            if body.evidence_hash != digest(json.dumps(details).encode()):
                raise HTTPException(409, "Review the latest evidence before approving")
            pending = connection.execute("""
                SELECT 1 FROM jobs WHERE device=? AND kind='recover' AND status IN ('queued','running')
            """, (device,)).fetchone()
            if pending:
                raise HTTPException(409, "A device recovery is already pending")
            approval = {"port": item["port"], "action": details["action"], "actual": details["actual"],
                        "severity": severity, "approved_at": now(), "note": body.note}
            job = enqueue(connection, device, "recover", incident, {"approval": approval})
            event(connection, device, "Recovery approved", {"job": job, **approval}, incident, severity)
            WAKE.set()
            return {"job": job}
        elif body.action in {"resolve", "verify", "verify_manual"}:
            if connection.execute("""
                SELECT 1 FROM jobs WHERE incident=? AND status IN ('queued','running')
            """, (incident,)).fetchone():
                raise HTTPException(409, "Wait for the approved job to finish")
            if not body.note.strip():
                raise HTTPException(422, "A verification result or resolution note is required")
            verified = body.action != "resolve"
            if body.action == "verify" and item["status"] != "verifying":
                raise HTTPException(409, "Passing IOS verification is required")
            if body.action == "verify_manual" and (item["status"] == "verifying" or connection.execute(
                "SELECT 1 FROM jobs WHERE incident=? AND kind='recover' AND started IS NOT NULL", (incident,)
            ).fetchone()):
                raise HTTPException(409, "Manual comparison requires an incident without platform recovery execution")
            stamp = now()
            method = {"verify": "automated", "verify_manual": "manual", "resolve": "manual closure"}[body.action]
            connection.execute("UPDATE incidents SET status='resolved',resolved=?,verified=?,method=? WHERE id=?",
                               (stamp, stamp if verified else None, method, incident))
            event(connection, device, "Independent test recorded" if verified else "Manually closed",
                  {"note": body.note}, incident, severity)
            if verified:
                event(connection, device, "Resolved", {"verified": stamp}, incident, severity)
        else:
            raise HTTPException(409, "Action is unavailable in the current state")
    return {"ok": True}


@app.get("/api/timeline", dependencies=[Depends(auth)])
def timeline(device: str | None = None, incident: int | None = None, severity: str | None = None,
             start: datetime | None = None, end: datetime | None = None, before: int | None = None):
    filters = [("device = ?", device), ("incident = ?", incident), ("severity = ?", severity),
               ("julianday(time) >= julianday(?)", start.isoformat() if start else None),
               ("julianday(time) <= julianday(?)", end.isoformat() if end else None), ("id < ?", before)]
    active = [(condition, value) for condition, value in filters if value is not None]
    where = " WHERE " + " AND ".join(condition for condition, _ in active) if active else ""
    with database() as connection:
        return rows(connection.execute("SELECT * FROM timeline" + where + " ORDER BY id DESC LIMIT 200",
                                       [value for _, value in active]))


@app.get("/api/backups/{backup}", dependencies=[Depends(auth)])
def download(backup: int):
    with database() as connection:
        row = connection.execute("SELECT * FROM backups WHERE id=?", (backup,)).fetchone()
    if not row:
        raise HTTPException(404, "Backup not found")
    try:
        data = read_backup(row)
    except (OSError, ValueError) as error:
        raise HTTPException(409, "Backup is unavailable or failed integrity verification") from error
    return Response(data, media_type="application/octet-stream",
                    headers={"Content-Disposition": f'attachment; filename="{row["path"]}"',
                             "Cache-Control": "no-store"})


@app.get("/api/drift/{device}", dependencies=[Depends(auth)])
def drift(device: str, backup: int | None = None):
    device_check(device)
    with database() as connection:
        query = "SELECT * FROM backups WHERE device=?"
        row = (connection.execute(query + " AND id=?", (device, backup)) if backup else
               connection.execute(query + " ORDER BY id DESC LIMIT 1", (device,))).fetchone()
    if not row:
        raise HTTPException(404, "No live configuration has been captured")
    try:
        original, current = baseline(device), read_backup(row).decode()
    except (OSError, ValueError) as error:
        raise HTTPException(409, "Configuration integrity verification failed") from error
    return {"baseline": normalize(original), "observed": normalize(current), "diff": changes(original, current),
            "time": row["created"], "backup": row["id"]}


@app.get("/api/analytics", dependencies=[Depends(auth)])
def analytics():
    with database() as connection:
        frequency = rows(connection.execute("""
            SELECT substr(opened,1,10) AS day, count(*) AS count FROM incidents GROUP BY day ORDER BY day
        """))
        reliability = rows(connection.execute("""
            SELECT device,count(*) AS collections, sum(status='succeeded') AS successful
            FROM jobs WHERE kind IN ('poll','collect','backup') AND status IN ('succeeded','failed') GROUP BY device
        """))
        automation = rows(connection.execute("SELECT status,count(*) AS count FROM jobs GROUP BY status"))
        recovery = rows(connection.execute("""
            SELECT incident,device, (julianday(finished)-julianday(started))*86400 AS seconds
            FROM jobs WHERE kind='recover' AND status='succeeded'
        """))
        timing = connection.execute("""
            SELECT avg((julianday(verified)-julianday(opened))*86400) AS mttr_seconds,
            count(verified) AS verified_incidents FROM incidents
        """).fetchone()
        config_history = rows(connection.execute("""
            SELECT id,time,device,incident,event,detail FROM timeline
            WHERE event='Configuration changed' OR (event='Detected' AND
                json_extract(detail,'$.kind')='config_drift') ORDER BY id DESC
        """))
        detection = connection.execute("""
            SELECT avg((julianday(i.opened)-julianday(o.observed_at))*86400) AS seconds,
                count(*) AS samples FROM incidents i JOIN incident_onsets o ON o.incident=i.id
        """).fetchone()
        comparison = rows(connection.execute("""
            SELECT kind, method, count(*) AS samples,
                avg((julianday(verified)-julianday(opened))*86400) AS seconds
            FROM incidents WHERE verified IS NOT NULL AND method IN ('manual','automated')
            GROUP BY kind, method ORDER BY kind, method
        """))
    return {"frequency": frequency, "reliability": reliability, "automation": automation, "recovery": recovery,
            "config_history": config_history, **dict(timing), "detection_delay": dict(detection),
            "manual_comparison": comparison}


@app.get("/api/reports/incidents.csv", dependencies=[Depends(auth)])
def export():
    with database() as connection:
        cursor = connection.execute("""
            SELECT id,device,kind,port,severity,status,opened,last_seen,resolved,verified,method FROM incidents
            ORDER BY id DESC
        """)
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(column[0] for column in cursor.description)
        writer.writerows(cursor)
    return Response(output.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": 'attachment; filename="incidents.csv"'})


@app.websocket("/api/live")
async def live(websocket: WebSocket):
    origin = websocket.headers.get("origin")
    host = websocket.headers.get("host")
    if not authorized(websocket) or (origin and origin not in {f"http://{host}", f"https://{host}"}):
        await websocket.close(code=1008)
        return
    await websocket.accept()
    from starlette.websockets import WebSocketDisconnect
    try:
        while True:
            with database() as connection:
                endpoint_state = endpoints.snapshot(connection, app.state.endpoint_addresses)
            await websocket.send_json({"updated": now(), "endpoints": endpoint_state})
            try:
                await asyncio.wait_for(websocket.receive_text(), 5)
            except TimeoutError:
                pass
    except (WebSocketDisconnect, OSError):
        return


DIST = ROOT / "frontend/dist"
if (DIST / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")
if (DIST / "docs-assets").is_dir():
    app.mount("/docs-assets", StaticFiles(directory=DIST / "docs-assets"), name="docs-assets")


@app.get("/")
def home():
    if not (DIST / "index.html").is_file():
        raise HTTPException(503, "Build the frontend before starting the combined server")
    return FileResponse(DIST / "index.html")
