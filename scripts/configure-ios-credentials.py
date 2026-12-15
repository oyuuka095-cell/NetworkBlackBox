"""Create a private runtime vars file for the existing IOS SSH account."""
import getpass
import json
import os
import sys
from pathlib import Path

from backend.runner import RUNTIME


def main():
    if not sys.stdin.isatty():
        raise SystemExit("Run this command in a local interactive Ubuntu terminal.")
    if os.environ.get("NBB_ANSIBLE_VARS"):
        raise SystemExit("NBB_ANSIBLE_VARS already selects an external credential file.")
    target = RUNTIME / "ansible-vars.yml"
    if target.exists():
        raise SystemExit(f"Credential file already exists: {target}")
    password = getpass.getpass("Password for the existing IOS inventory user: ")
    if not password:
        raise SystemExit("An empty password was not saved.")
    RUNTIME.mkdir(mode=0o700, parents=True, exist_ok=True)
    with os.fdopen(os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as stream:
        json.dump({"ansible_password": password}, stream)
        stream.write("\n")
    print(f"Private vars file saved to {target}. The next collection will read it.")


if __name__ == "__main__":
    main()
