import json
import os
import re
import signal
import subprocess
import tempfile
import threading
import time
from pathlib import Path

from .rules import DEVICES, ROOT, VLANS

RUNTIME = Path(os.environ.get("NBB_RUNTIME", ROOT / ".runtime")).resolve()


ANSIBLE_LOCK = threading.Lock()


def run(play, device, variables=None, on_event=None):
    if (play not in {"collect", "recover", "endpoint_ports"} or device not in DEVICES
            or (play == "endpoint_ports" and device not in VLANS)):
        raise ValueError("Unknown Ansible operation or device")
    env = os.environ.copy()
    local = RUNTIME / "ansible"
    local.mkdir(mode=0o700, parents=True, exist_ok=True)
    env.update({
        "ANSIBLE_CONFIG": str(ROOT / "ansible.cfg"),
        "ANSIBLE_LOCAL_TEMP": str(local),
        "ANSIBLE_PERSISTENT_CONTROL_PATH_DIR": str(local / "connections"),
        "ANSIBLE_CALLBACK_PLUGINS": str(ROOT / "backend/callback_plugins"),
        "ANSIBLE_STDOUT_CALLBACK": "nbb_events",
        "ANSIBLE_FORCE_COLOR": "0",
        "ANSIBLE_HOST_KEY_CHECKING": "True",
        "ANSIBLE_HOST_KEY_AUTO_ADD": "False",
        "ANSIBLE_PERSISTENT_LOG_MESSAGES": "False",
    })
    command = [
        str(ROOT / ".venv/bin/ansible-playbook"), "-i", str(ROOT / "inventory/hosts.ini"),
        str(ROOT / f"playbooks/nbb_{play}.yml"), "--limit", device, "--forks", "1"
    ]
    default_credentials = RUNTIME / "ansible-vars.yml"
    credentials = os.environ.get("NBB_ANSIBLE_VARS") or (
        str(default_credentials) if default_credentials.exists() else None
    )
    if credentials:
        path = Path(credentials).expanduser().resolve()
        metadata = path.stat()
        if metadata.st_uid != os.getuid() or metadata.st_mode & 0o077 or not path.is_file():
            raise ValueError("Ansible variables file must be a private file owned by the service user")
        command += ["--extra-vars", f"@{path}"]
    if variables:
        command += ["--extra-vars", json.dumps(variables)]
    started = time.monotonic()
    events, recap, outputs, facts = [], {}, {}, {}
    diagnostics = ""
    # Open a separate file description so reads never change Ansible's output offset.
    with tempfile.TemporaryFile() as stdout, tempfile.TemporaryFile() as stderr, \
            open(f"/proc/self/fd/{stdout.fileno()}", "rb") as reader, subprocess.Popen(
                command, cwd=ROOT, env=env, stdout=stdout, stderr=stderr, start_new_session=True
            ) as process:
        while True:
            complete = process.poll() is not None
            while True:
                position = reader.tell()
                line = reader.readline()
                if not line or (not complete and not line.endswith(b"\n")):
                    reader.seek(position)
                    break
                line = line.decode(errors="replace").rstrip()
                if not line.startswith("NBB "):
                    diagnostics = (diagnostics + "\n" + redact(line))[-4000:]
                    continue
                event = json.loads(line[4:])
                if "recap" in event:
                    recap = event["recap"].get(device, {})
                    continue
                if "stdout" in event:
                    outputs[event["task"]] = event.pop("stdout")
                facts.update(event.pop("facts", {}))
                if event.get("message"):
                    event["message"] = redact(event["message"])
                if event["status"] != "running":
                    events.append(event)
                if on_event:
                    on_event(event)
            if complete:
                break
            if time.monotonic() - started >= 150:
                try:
                    os.killpg(process.pid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
                process.wait()
                diagnostics += "\nAnsible execution timed out."
            else:
                time.sleep(.15)
        stderr_size = stderr.seek(0, os.SEEK_END)
        stderr.seek(max(0, stderr_size - 4000))
        diagnostics += "\n" + redact(stderr.read().decode(errors="replace"))
    return {
        "ok": process.returncode == 0 and bool(recap) and not recap.get("failures") and not recap.get("unreachable"),
        "returncode": process.returncode, "duration": round(time.monotonic() - started, 2),
        "events": events, "recap": recap, "diagnostics": diagnostics.strip()[-4000:],
        "outputs": outputs, "facts": facts,
    }


def redact(message):
    return re.sub(r"""(?i)(password|secret|token)(["']?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|\S+)""",
                  r"\1\2[redacted]", message)
