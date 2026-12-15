import difflib
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEVICES = {
    "R1": ("192.168.99.1", "Primary Gateway"),
    "R2": ("192.168.99.2", "Secondary Gateway"),
    "SW1": ("192.168.10.254", "Finance Access Switch"),
    "SW2": ("192.168.20.254", "IT Access Switch"),
    "SW3": ("192.168.30.254", "HR Access Switch"),
}
VLANS = {"SW1": 10, "SW2": 20, "SW3": 30}
PORTS = {"Ethernet0/1", "Ethernet0/2"}
UPLINKS = {"Ethernet0/0", "Ethernet0/3"}
VOLATILE = re.compile(
    r"^(?:Building configuration|Current configuration\s*:|!\s*(?:Last configuration change|NVRAM config last updated|Time:))"
)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def normalize(config):
    return "\n".join(line.rstrip() for line in config.splitlines() if not VOLATILE.match(line)).strip()


def baseline(device):
    relative = f"baseline/{device}.cfg"
    files = dict(line.split(maxsplit=1)[::-1] for line in
                 (ROOT / "baseline/checksums.sha256").read_text().splitlines())
    data = (ROOT / relative).read_bytes()
    if digest(data) != files.get(relative):
        raise ValueError(f"Baseline checksum mismatch for {device}")
    return data.decode()


def changes(before, after):
    return list(difflib.unified_diff(normalize(before).splitlines(), normalize(after).splitlines(),
                                     fromfile="Approved baseline", tofile="Observed configuration",
                                     lineterm=""))


def ports(config):
    return {
        match[1]: [line.strip() for line in match[2].splitlines() if line.strip()]
        for match in re.finditer(r"^interface (\S+)\n((?:[ \t][^\n]*\n?)*)", normalize(config), re.M)
    }


def interface_states(output):
    return {
        match[1]: {"link": match[2], "protocol": match[3]}
        for match in re.finditer(
            r"^(\S+) is (administratively down|down|up|reset), line protocol is (up|down)", output, re.M
        )
    }


def access_vlan(lines):
    return next((int(line.split()[-1]) for line in lines
                 if re.fullmatch(r"switchport access vlan \d+", line)), 1)


def hsrp_states(output):
    return {f"{m[1]}/{m[2]}": m[3].lower() for m in re.finditer(
        r"^\s*(\S+)\s+(\d+)\s+\d+\s+(?:P\s+)?(Active|Standby|Listen|Speak|Init|Learn|Disabled)\b",
        output, re.M | re.I)}


def active_vlans(output):
    return {int(match[1]) for match in re.finditer(r"^\s*(\d+)\s+\S+\s+active(?:\s|$)", output or "", re.M)}


def diagnose(device, expected, actual, interfaces):
    result = []
    configured = ports(actual)
    for port, wanted in ports(expected).items():
        if port not in configured or "shutdown" in wanted:
            continue
        current = configured[port]
        interface = interfaces.get(port, {})
        endpoint_allowed = (device in VLANS and port in PORTS and
                            "switchport mode access" in wanted and "switchport mode access" in current and
                            not any(line.startswith("switchport voice vlan") for line in current + wanted) and
                            access_vlan(wanted) == VLANS[device])
        if "shutdown" in current or interface.get("link") == "administratively down":
            result.append(("admin_down", port, "high", {
                "expected": wanted, "actual": current, "interface": interface,
                "cause": "IOS reports an administrative shutdown or the running configuration contains shutdown.",
                "confidence": "Observed", "action": "enable" if endpoint_allowed and "shutdown" in current
                and access_vlan(current) == VLANS[device] else None
            }))
        elif interface.get("link") == "down" or interface.get("protocol") == "down":
            # Missing descriptions on unassigned ports provide no expectation of a live link.
            if (device in VLANS and port in PORTS | UPLINKS) or any(
                line.startswith(("ip address ", "standby ")) for line in wanted
            ):
                result.append(("link_down", port, "medium", {
                    "expected": "Link and line protocol up", "actual": interface,
                    "cause": "Peer, cabling, interface, or endpoint readiness may explain the link state.",
                    "confidence": "Unverified cause", "action": None
                }))
        if device in VLANS and port in PORTS | UPLINKS and access_vlan(wanted) != access_vlan(current):
            result.append(("vlan_mismatch", port, "high", {
                "expected": wanted, "actual": current, "interface": interface,
                "cause": "Running switchport access VLAN differs from its approved baseline.",
                "confidence": "Verified configuration mismatch",
                "action": "vlan" if endpoint_allowed and "shutdown" not in current else None
            }))
    return result
