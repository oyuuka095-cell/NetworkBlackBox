"""Correlate Ubuntu ICMP measurements with fresh read-only IOS access-port evidence."""
import json
import logging
import os
import re
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from ipaddress import IPv4Address, IPv4Network

from . import runner
from .rules import ROOT, VLANS, interface_states
from .store import database, event, now, rows

PING_INTERVAL = 30
PORT_INTERVAL = 90
ENDPOINTS = {
    f"PC{index * 2 + port}": (switch, f"Ethernet0/{port}", vlan)
    for index, (switch, vlan) in enumerate(VLANS.items()) for port in (1, 2)
}
PING_SUMMARY = re.compile(r"(\d+) packets transmitted, (\d+) (?:packets )?received")
PING_RTT = re.compile(r"=\s*[\d.]+/([\d.]+)/[\d.]+/[\d.]+\s+ms")


def addresses():
    configured = json.loads((ROOT / "inventory/endpoints.json").read_text())
    if not isinstance(configured, dict) or configured.keys() != ENDPOINTS.keys():
        raise ValueError("Endpoint inventory must contain exactly PC1–PC6")
    result = {}
    for name, (_, _, vlan) in ENDPOINTS.items():
        address = IPv4Address(configured[name])
        subnet = IPv4Network(f"192.168.{vlan}.0/24")
        if address not in subnet or int(address) - int(subnet.network_address) in {0, 1, 2, 3, 254, 255}:
            raise ValueError(f"{name} is not a host address allocated to its lab subnet")
        if address in result.values():
            raise ValueError("Endpoint IP addresses must be unique")
        result[name] = address
    return {name: str(address) for name, address in result.items()}


def parse_ping(output, returncode):
    counts = PING_SUMMARY.search(output)
    if returncode > 1 or not counts:
        return {"error": "Ubuntu could not complete an ICMP measurement"}
    sent, received = map(int, counts.groups())
    if sent <= 0 or not 0 <= received <= sent:
        return {"error": "Invalid ICMP packet counts"}
    rtt = PING_RTT.search(output)
    return {"sent": sent, "received": received, "loss_pct": round(100 * (sent - received) / sent, 1),
            "rtt_ms": float(rtt[1]) if rtt and received else None}


def ping(address):
    try:
        result = subprocess.run(["ping", "-n", "-c", "3", "-i", "0.25", "-W", "2", address],
                                capture_output=True, text=True, timeout=8,
                                env={**os.environ, "LC_ALL": "C"})
        return parse_ping(result.stdout, result.returncode)
    except (OSError, subprocess.TimeoutExpired):
        return {"error": "Ubuntu ping was unavailable or exceeded its deadline"}


def parse_ports(output):
    if len(output) != 4:
        return {}
    data = {}
    for index, number in enumerate((1, 2)):
        name = f"Ethernet0/{number}"
        interface = interface_states(output[index]).get(name)
        if not interface:
            continue
        vlan = re.search(r"^Access Mode VLAN:\s*(\d+)\b", output[index + 2], re.M | re.I)
        mode = re.search(r"^Administrative Mode:\s*(\S+(?: \S+)?)\s*$", output[index + 2], re.M | re.I)
        data[name] = {**interface, "admin": "down" if interface["link"] == "administratively down" else
                      "up" if interface["link"] in {"up", "down"} else None,
                      "vlan": int(vlan[1]) if vlan else None, "mode": mode[1] if mode else None}
    return data


def fresh(stamp, moment, limit):
    return bool(stamp and 0 <= (moment - datetime.fromisoformat(stamp)).total_seconds() <= limit)


def correlate(icmp, port, expected_vlan):
    received = icmp.get("received")
    down = port.get("link") in {"down", "administratively down"} or port.get("protocol") == "down"
    wrong_vlan = port.get("vlan") is not None and port["vlan"] != expected_vlan
    is_access = port.get("mode") in {"static access", "access"}
    if received is None:
        return ("warning", "No current ICMP measurement; IOS reports an access-port issue.") if down or wrong_vlan else (
            "unknown", icmp.get("error", "Current ICMP evidence is unavailable."))
    if received == 0:
        if icmp.get("loss_streak", 0) >= 2:
            if down or wrong_vlan:
                return "failed", "Two consecutive ICMP checks received no replies, and IOS reports a port or VLAN fault."
            if port.get("link"):
                return "failed", "Two consecutive ICMP checks received no replies. IOS did not report a down port or VLAN mismatch."
            return "failed", "Two consecutive ICMP checks received no replies from Ubuntu. Current IOS port evidence is unavailable."
        return "warning", "Ubuntu received no ICMP replies; endpoint impact is possible."
    if icmp["loss_pct"] > 0 or down or wrong_vlan:
        return "warning", "ICMP replies were observed, with packet loss or conflicting access-port evidence."
    if is_access and port.get("link") == port.get("protocol") == "up" and port.get("vlan") == expected_vlan:
        return "healthy", "All ICMP requests received replies and IOS confirms the expected access VLAN and port state."
    return "warning", "ICMP replied; access-port evidence is missing or incomplete."


def snapshot(connection, configured):
    moment = datetime.now(timezone.utc)
    checks = {row["endpoint"]: row for row in rows(connection.execute("SELECT * FROM endpoint_probes"))}
    switches = {row["device"]: row for row in rows(connection.execute("SELECT * FROM endpoint_ports"))}
    endpoints = []
    for name, (device, interface, vlan) in ENDPOINTS.items():
        address = configured.get(name)
        check = checks.get(name, {})
        if check.get("ip") != address:
            check = {}
        switch = switches.get(device, {})
        checked, port_checked = check.get("observed"), switch.get("observed")
        icmp_current = fresh(checked, moment, 3 * PING_INTERVAL)
        port_fresh = fresh(port_checked, moment, 3 * PORT_INTERVAL)
        icmp = check.get("data", {})
        switch_data = switch.get("data", {})
        port = switch_data.get(interface, {})
        port_current = port_fresh and bool(port)
        state, reason = correlate(icmp if icmp_current else {}, port if port_current else {}, vlan)
        endpoints.append({"endpoint": name, "ip": address, "device": device, "interface": interface,
                          "expected_vlan": vlan, "state": state, "reason": reason, "checked": checked,
                          "port_checked": port_checked, "icmp_current": icmp_current, "port_current": port_current,
                          "icmp": icmp, "port": port,
                          "port_error": switch_data.get("_error") if port_fresh and not port else None})
    return endpoints


def transitions(connection, configured):
    for endpoint in snapshot(connection, configured):
        state = endpoint["state"]
        if state not in {"healthy", "failed"}:
            continue
        name, address = endpoint["endpoint"], endpoint["ip"]
        previous = connection.execute("SELECT ip,state FROM endpoint_confirmed WHERE endpoint=?", (name,)).fetchone()
        previous_state = previous["state"] if previous and previous["ip"] == address else None
        if previous_state == state:
            continue
        connection.execute("INSERT OR REPLACE INTO endpoint_confirmed VALUES(?,?,?)", (name, address, state))
        if state == "failed" or previous_state == "failed":
            event(connection, endpoint["device"], "Endpoint failure" if state == "failed" else "Endpoint recovery",
                  endpoint, severity="high" if state == "failed" else None)


def store_pings(connection, configured, measurements):
    for name, measurement in measurements.items():
        address = configured[name]
        previous = connection.execute(
            "SELECT ip,observed,data FROM endpoint_probes WHERE endpoint=?", (name,)
        ).fetchone()
        streak = 0
        if measurement.get("received") == 0:
            streak = 1
            if (previous and previous["ip"] == address
                    and fresh(previous["observed"], datetime.now(timezone.utc), 2 * PING_INTERVAL)):
                streak += json.loads(previous["data"]).get("loss_streak", 0)
        connection.execute("INSERT OR REPLACE INTO endpoint_probes VALUES(?,?,?,?)",
                           (name, address, now(), json.dumps({**measurement, "loss_streak": streak})))
    transitions(connection, configured)


def monitor_icmp(stop, configured):
    if not configured:
        return
    with ThreadPoolExecutor(max_workers=3, thread_name_prefix="endpoint-icmp") as pool:
        while not stop.is_set():
            started = time.monotonic()
            try:
                measurements = dict(zip(configured, pool.map(ping, configured.values())))
                with database() as connection:
                    store_pings(connection, configured, measurements)
            except Exception:
                logging.exception("Endpoint ICMP monitoring failed")
            stop.wait(max(0, PING_INTERVAL - (time.monotonic() - started)))


def monitor_ports(stop, configured):
    if not configured:
        return
    while not stop.is_set():
        started = time.monotonic()
        for device in VLANS:
            if stop.is_set():
                return
            if not runner.ANSIBLE_LOCK.acquire(timeout=2):
                continue
            try:
                result = runner.run("endpoint_ports", device)
                output = result["outputs"].get("Read endpoint interfaces and access VLANs", [])
                sample = parse_ports(output)
                if not result["ok"]:
                    sample["_error"] = next((entry["message"] for entry in result["events"] if entry.get("message")),
                                            "Read-only IOS access-port collection failed")
                elif len(sample) != 2:
                    sample["_error"] = "IOS returned incomplete access-port evidence"
                with database() as connection:
                    connection.execute("INSERT OR REPLACE INTO endpoint_ports VALUES(?,?,?)",
                                       (device, now(), json.dumps(sample)))
                    transitions(connection, configured)
            except Exception:
                logging.exception("Could not collect read-only endpoint port state from %s", device)
            finally:
                runner.ANSIBLE_LOCK.release()
        stop.wait(max(1, PORT_INTERVAL - (time.monotonic() - started)))
