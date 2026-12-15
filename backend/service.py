import json
import logging
import os
import socket
import threading
import uuid

from . import runner
from .rules import (DEVICES, VLANS, PORTS, access_vlan, active_vlans, baseline, changes, diagnose, digest,
                    hsrp_states, interface_states, normalize, ports)
from .store import database, event, now, rows, signal

WAKE = threading.Event()


def probe(device):
    try:
        with socket.create_connection((DEVICES[device][0], 22), timeout=3):
            return "reachable"
    except ConnectionRefusedError:
        return "reachable"
    except TimeoutError:
        return "unreachable"
    except OSError:
        return "unknown"


def save_backup(device, config, reason):
    with database() as connection:
        latest = connection.execute("SELECT * FROM backups WHERE device=? ORDER BY id DESC LIMIT 1",
                                    (device,)).fetchone()
    different = True
    if latest:
        try:
            different = normalize(read_backup(latest).decode()) != normalize(config)
            if reason == "poll" and not different:
                return latest["id"]
        except (OSError, ValueError):
            pass
    directory = runner.RUNTIME / "backups"
    directory.mkdir(mode=0o700, exist_ok=True)
    path = directory / f"{device}-{now().replace(':', '')}-{uuid.uuid4().hex[:8]}.cfg"
    data = config.encode()
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb") as stream:
        stream.write(data)
        stream.flush()
        os.fsync(stream.fileno())
    if digest(path.read_bytes()) != digest(data):
        raise ValueError("Backup integrity verification failed")
    with database() as connection:
        backup = connection.execute(
            "INSERT INTO backups(device,created,sha256,path,reason) VALUES(?,?,?,?,?)",
            (device, now(), digest(data), path.name, reason)
        ).lastrowid
        event(connection, device, "Backup recorded", {"backup": backup, "reason": reason})
        if latest and different:
            event(connection, device, "Configuration changed", {"previous": latest["id"], "backup": backup})
    return backup


def read_backup(row):
    path = runner.RUNTIME / "backups" / row["path"]
    data = path.read_bytes()
    if digest(data) != row["sha256"]:
        raise ValueError("Backup checksum mismatch")
    return data


def evidence(cause, actual, expected, confidence="Observed"):
    return {"cause": cause, "actual": actual, "expected": expected, "confidence": confidence, "action": None}


def collect(device, reason, on_event=None):
    result = runner.run("collect", device, on_event=on_event)
    outputs = result.pop("outputs")
    reach = "reachable" if any(e["status"] == "ok" for e in result["events"]
                               if e["task"] != "Enforce endpoint port allowlist") else probe(device)
    running = outputs.get("Collect running configuration and interfaces", [])
    if len(running) == 2 and running[0].rstrip().splitlines()[-1:] == ["end"]:
        config, interface_output = running
    else:
        config, interface_output = None, ""
    data = {
        "facts": result.pop("facts"), "interfaces": interface_states(interface_output),
        "hsrp": hsrp_states("\n".join(outputs.get("Collect router HSRP state", []))),
        "vlans": "\n".join(outputs.get("Collect switch VLAN state", [])) or None,
        "drift": None, "backup": None, "collected": config is not None,
    }
    detected = []
    if reach == "unreachable":
        detected.append(("unreachable", "", "critical", evidence(
            "The management SSH probe timed out from the automation server.",
            "TCP/22 timed out", "Management SSH responds", "Observed from server")))
    if not result["ok"]:
        failures = [entry.get("message") for entry in result["events"] if entry.get("message")]
        auth_failed = any("authentication" in message.lower() for message in failures)
        detected.append(("automation_failure", "", "medium", evidence(
            "IOS SSH authentication failed." if auth_failed else "Read-only Ansible collection failed.",
            failures or result["recap"], "Authenticated IOS collection")))
    if config is not None:
        try:
            approved = baseline(device)
            diff = changes(approved, config)
            data["drift"] = bool(diff)
            if diff:
                detected.append(("config_drift", "", "medium", evidence(
                    "Normalized running configuration differs from the approved baseline.",
                    f"{sum(line[:1] in ('+', '-') for line in diff[2:])} changed lines",
                    "Approved baseline")))
            detected.extend(diagnose(device, approved, config, data["interfaces"]))
            vlan_output = data["vlans"]
            if device in VLANS and vlan_output and "VLAN Name" in vlan_output and VLANS[device] not in active_vlans(vlan_output):
                detected.append(("vlan_unavailable", "", "high", evidence(
                    "The department VLAN is absent or inactive in the switch VLAN table.",
                    "Absent or inactive", f"VLAN {VLANS[device]} active")))
        except (OSError, ValueError) as error:
            data["baseline_error"] = str(error)
        try:
            data["backup"] = save_backup(device, config, reason)
        except (OSError, ValueError) as error:
            detected.append(("backup_failure", "", "high", evidence(
                "The running configuration could not be stored and verified.", str(error), "Verified backup")))
    elif reason in {"backup", "pre-change"}:
        detected.append(("backup_failure", "", "high", evidence(
            "Ansible did not return a complete running configuration.", "Unavailable", "Complete running configuration")))
    with database() as connection:
        previous = connection.execute("SELECT data FROM observations WHERE device=?", (device,)).fetchone()
        if previous:
            previous_data = json.loads(previous["data"])
            old = previous_data.get("last_observed_hsrp", previous_data.get("hsrp", {}))
            for group, state in data["hsrp"].items():
                if group in old and old[group] != state:
                    detected.append(("hsrp_change", group, "medium", evidence(
                        "IOS reports an HSRP state transition.", state, old[group])))
            data["last_observed_hsrp"] = {**old, **data["hsrp"]}
        else:
            data["last_observed_hsrp"] = data["hsrp"]
        connection.execute("INSERT OR REPLACE INTO observations VALUES(?,?,?,?)",
                           (device, now(), reach, json.dumps(data)))
        for kind, port, severity, details in detected:
            signal(connection, device, kind, port, severity, details)
    result["observation"] = data
    return result, config


def recovery_plan(device, port, action, approved, current, stored):
    if device not in VLANS or port not in PORTS or action not in {"enable", "vlan"}:
        raise ValueError("Target or operation is outside the endpoint recovery allowlist")
    if current != stored:
        raise ValueError("Port configuration changed since approval. Review the latest incident evidence.")
    if (not approved or not current or "shutdown" in approved or access_vlan(approved) != VLANS[device]
            or any("switchport mode access" not in lines for lines in (approved, current))
            or any(line.startswith("switchport voice vlan") for line in approved + current)):
        raise ValueError("Port configuration is outside the approved recovery policy")
    if action == "enable" and ("shutdown" not in current or access_vlan(current) != VLANS[device]):
        raise ValueError("Enable requires the approved VLAN and an observed shutdown")
    if action == "vlan" and ("shutdown" in current or access_vlan(current) == VLANS[device]):
        raise ValueError("VLAN change requires an enabled port with an observed mismatch")
    return {"port": port, "action": action, "vlan": VLANS[device], "approved_lines": current}


def recover(job):
    device, incident = job["device"], job["incident"]
    request = job["result"]["approval"]
    port, action = request["port"], request["action"]
    result = {"approval": request, "ok": False}
    try:
        pre, config = collect(device, "pre-change", record_progress(job["id"], "Preflight"))
        result["preflight"] = pre
        backup = pre["observation"]["backup"]
        if not pre["ok"] or config is None or not backup:
            raise ValueError("Preflight collection and verified backup are required")
        with database() as connection:
            current_state = connection.execute("SELECT status FROM incidents WHERE id=?", (incident,)).fetchone()
            if not current_state or current_state["status"] == "resolved":
                raise ValueError("Incident is no longer eligible for recovery")
        settings = recovery_plan(device, port, action, ports(baseline(device)).get(port),
                                 ports(config).get(port), request["actual"])
        if action == "vlan" and settings["vlan"] not in active_vlans(pre["observation"]["vlans"]):
            raise ValueError("The approved VLAN must already exist and be active")
        with database() as connection:
            event(connection, device, "Ansible execution started", {"action": action, "port": port, "backup": backup},
                  incident, request["severity"])
        execution = runner.run("recover", device, settings, on_event=record_progress(job["id"], "Recovery"))
        execution.pop("outputs")
        execution.pop("facts")
        result["execution"] = execution
        with database() as connection:
            event(connection, device, "Ansible execution finished", {"ok": execution["ok"], "recap": execution["recap"]},
                  incident, request["severity"])
        post, actual = collect(device, "post-change", record_progress(job["id"], "Verification"))
        result["postflight"] = post
        current = ports(actual or "").get(port)
        state = post["observation"]["interfaces"].get(port, {})
        verified = bool(execution["ok"] and post["ok"] and current and "shutdown" not in current
                        and state.get("link") == state.get("protocol") == "up"
                        and "switchport mode access" in current
                        and access_vlan(current) == settings["vlan"]
                        and (action == "enable" or settings["vlan"] in active_vlans(post["observation"]["vlans"])))
        result["verification"] = {"ios_port_verified": verified, "interface": state,
                                  "endpoint": "Independent operator verification required"}
        result["ok"] = verified
        if not verified:
            result["error"] = "IOS verification did not pass. Review execution evidence and the pre-change backup."
        with database() as connection:
            event(connection, device, "Verification", result["verification"], incident, request["severity"])
            if verified:
                connection.execute("UPDATE incidents SET status='verifying' WHERE id=?", (incident,))
    except (ValueError, OSError) as error:
        result["error"] = str(error)
    return result


def enqueue(connection, device, kind, incident=None, result=None):
    job = connection.execute("""
        INSERT INTO jobs(device,kind,status,created,incident,result) VALUES(?,?,'queued',?,?,?)
    """, (device, kind, now(), incident, json.dumps(result) if result else None)).lastrowid
    return job


def record_progress(job_id, phase):
    def record(detail):
        with database() as connection:
            connection.execute(
                "INSERT INTO job_events(job,time,phase,detail) VALUES(?,?,?,?)",
                (job_id, now(), phase, json.dumps(detail)),
            )
    return record


def work(stop):
    while not stop.is_set():
        try:
            with database() as connection:
                connection.execute("BEGIN IMMEDIATE")
                job = rows(connection.execute("SELECT * FROM jobs WHERE status='queued' ORDER BY id LIMIT 1"))
                if job:
                    job = job[0]
                    connection.execute("UPDATE jobs SET status='running',started=? WHERE id=?", (now(), job["id"]))
            if not job:
                WAKE.wait(2)
                WAKE.clear()
                continue
            try:
                with runner.ANSIBLE_LOCK:
                    if job["kind"] == "recover":
                        result = recover(job)
                    else:
                        result, _ = collect(job["device"], job["kind"], record_progress(job["id"], "Collection"))
                if job["kind"] == "backup" and not result["observation"]["backup"]:
                    result["ok"] = False
            except Exception:
                logging.exception("Job %s failed", job["id"])
                result = {"ok": False, "error": "Internal job failure. See server logs."}
            with database() as connection:
                status = "succeeded" if result["ok"] else "failed"
                connection.execute("UPDATE jobs SET status=?,finished=?,result=? WHERE id=?",
                                   (status, now(), json.dumps(result), job["id"]))
                event(connection, job["device"], "Job finished",
                      {"job": job["id"], "kind": job["kind"], "status": status}, job["incident"])
                if not result["ok"] and job["kind"] == "recover":
                    signal(connection, job["device"], "recovery_failure", "", "high", evidence(
                        "Recovery workflow did not complete.", result.get("error"), "Verified recovery"))
        except Exception:
            logging.exception("Job worker error")
            stop.wait(3)


def poll(stop):
    while not stop.wait(5):
        with database() as connection:
            row = connection.execute("SELECT value FROM settings WHERE key='poll_seconds'").fetchone()
            interval = int(row[0]) if row else 0
            if not interval:
                continue
            connection.execute("BEGIN IMMEDIATE")
            for device in DEVICES:
                pending = connection.execute("""
                    SELECT 1 FROM jobs WHERE device=? AND (status IN ('queued','running') OR
                      (kind IN ('collect','poll','backup') AND julianday(created) > julianday('now',?)))
                """, (device, f"-{interval} seconds")).fetchone()
                if not pending:
                    enqueue(connection, device, "poll")
        WAKE.set()
