#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
runtime="${NBB_RUNTIME:-$PWD/.runtime}"
[[ -s "$runtime/server.pid" ]] || { echo "No server PID recorded."; exit 0; }
pid="$(<"$runtime/server.pid")"
[[ "$pid" =~ ^[1-9][0-9]*$ ]] || { echo "Invalid PID file." >&2; exit 1; }
if [[ -r "/proc/$pid/cmdline" ]] && tr '\0' '\n' < "/proc/$pid/cmdline" | rg -xq 'backend\.serve|backend\.main:app'; then
    kill -TERM "$pid"
    for attempt in {1..175}; do
        if [[ ! -r "/proc/$pid/cmdline" ]] || ! tr '\0' '\n' < "/proc/$pid/cmdline" | rg -xq 'backend\.serve|backend\.main:app'; then
            echo "Platform stopped."
            exit 0
        fi
        sleep 1
    done
    echo "Shutdown is still pending. Review $runtime/server.log." >&2
    exit 1
fi
echo "No matching platform process is running."
