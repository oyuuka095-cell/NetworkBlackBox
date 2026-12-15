import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone

from .runner import RUNTIME

SCHEMA = """
CREATE TABLE IF NOT EXISTS observations (
 device TEXT PRIMARY KEY, observed TEXT, state TEXT, data TEXT
);
CREATE TABLE IF NOT EXISTS incidents (
 id INTEGER PRIMARY KEY, device TEXT, kind TEXT, port TEXT, severity TEXT,
 status TEXT, opened TEXT, last_seen TEXT, resolved TEXT, verified TEXT,
 method TEXT, evidence TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS active_signal
 ON incidents(device,kind,port) WHERE status != 'resolved';
CREATE TABLE IF NOT EXISTS timeline (
 id INTEGER PRIMARY KEY, time TEXT, device TEXT, incident INTEGER,
 severity TEXT, event TEXT, detail TEXT
);
CREATE TABLE IF NOT EXISTS jobs (
 id INTEGER PRIMARY KEY, device TEXT, kind TEXT, status TEXT, created TEXT,
 started TEXT, finished TEXT, incident INTEGER, result TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS unfinished_recovery ON jobs(incident)
 WHERE kind='recover' AND status IN ('queued','running');
CREATE TABLE IF NOT EXISTS job_events (
 id INTEGER PRIMARY KEY, job INTEGER NOT NULL, time TEXT NOT NULL,
 phase TEXT NOT NULL, detail TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS job_event_order ON job_events(job,id);
CREATE TABLE IF NOT EXISTS backups (
 id INTEGER PRIMARY KEY, device TEXT, created TEXT, sha256 TEXT, path TEXT, reason TEXT
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS incident_onsets (
 incident INTEGER PRIMARY KEY, observed_at TEXT NOT NULL, evidence TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS endpoint_probes (
 endpoint TEXT PRIMARY KEY, ip TEXT NOT NULL, observed TEXT NOT NULL, data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS endpoint_ports (
 device TEXT PRIMARY KEY, observed TEXT NOT NULL, data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS endpoint_confirmed (
 endpoint TEXT PRIMARY KEY, ip TEXT NOT NULL, state TEXT NOT NULL
);
"""


def now():
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def database():
    RUNTIME.mkdir(mode=0o700, parents=True, exist_ok=True)
    connection = sqlite3.connect(RUNTIME / "network.sqlite3", timeout=10)
    try:
        connection.row_factory = sqlite3.Row
        with connection:
            yield connection
    finally:
        connection.close()


def init():
    with database() as connection:
        connection.execute("PRAGMA journal_mode=WAL")
        connection.executescript(SCHEMA)


def rows(cursor):
    result = []
    for row in cursor:
        data = dict(row)
        for name in ("data", "evidence", "detail", "result"):
            if name in data and data[name] is not None:
                data[name] = json.loads(data[name])
        result.append(data)
    return result


def event(connection, device, name, detail, incident=None, severity=None):
    connection.execute(
        "INSERT INTO timeline(time,device,incident,severity,event,detail) VALUES(?,?,?,?,?,?)",
        (now(), device, incident, severity, name, json.dumps(detail))
    )


def signal(connection, device, kind, port, severity, evidence):
    active = connection.execute(
        "SELECT id,evidence FROM incidents WHERE device=? AND kind=? AND port=? AND status!='resolved'",
        (device, kind, port)
    ).fetchone()
    payload = json.dumps(evidence)
    stamp = now()
    if active:
        connection.execute("""UPDATE incidents SET last_seen=?,evidence=?,
                           status=CASE WHEN status='verifying' THEN 'acknowledged' ELSE status END WHERE id=?""",
                           (stamp, payload, active["id"]))
        if active["evidence"] != payload:
            event(connection, device, "Evidence updated", {"kind": kind, "port": port}, active["id"], severity)
        return
    incident = connection.execute("""
        INSERT INTO incidents(device,kind,port,severity,status,opened,last_seen,evidence)
        VALUES(?,?,?,?,'open',?,?,?)
    """, (device, kind, port, severity, stamp, stamp, payload)).lastrowid
    event(connection, device, "Detected", {"kind": kind, "port": port}, incident, severity)
    event(connection, device, "Diagnosed", {"cause": evidence["cause"]}, incident, severity)
