"""Read-only connectivity and IOS-state checks against the real inventory."""
import json
import sys

from backend.rules import DEVICES, interface_states, ports
from backend.runner import run
from backend.service import probe


def main():
    succeeded = True
    for device in DEVICES:
        result = run("collect", device)
        print(json.dumps({"device": device, "tcp_22": probe(device), "Ansible": result["recap"],
                          "tasks": result["events"], "duration": result["duration"]}), flush=True)
        succeeded &= result["ok"]
        if device == "SW1":
            collection = result["outputs"].get("Collect running configuration and interfaces")
            if collection:
                config, interfaces = collection
                print(json.dumps({"device": device, "interface": "Ethernet0/1",
                                  "state": interface_states(interfaces).get("Ethernet0/1"),
                                  "shutdown_configured": "shutdown" in ports(config).get("Ethernet0/1", [])}))
    return 0 if succeeded else 1


if __name__ == "__main__":
    sys.exit(main())
