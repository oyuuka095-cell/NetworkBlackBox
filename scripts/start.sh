#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
umask 077
export NBB_RUNTIME="${NBB_RUNTIME:-$PWD/.runtime}"
mkdir -p "$NBB_RUNTIME"
NBB_RUNTIME="$(realpath -- "$NBB_RUNTIME")"
if [[ ! -f frontend/dist/index.html || ! -f frontend/dist/docs-assets/swagger-ui-bundle.js ]]; then
    (cd frontend && npm ci && npm run build)
fi
if [[ ! -x .venv/bin/uvicorn ]]; then
    echo 'Install the backend requirements with .venv/bin/pip install -r backend/requirements.txt.' >&2
    exit 1
fi
exec 9>"$NBB_RUNTIME/start.lock"
flock -n 9 || { echo "Another start command is in progress." >&2; exit 1; }
if [[ -s "$NBB_RUNTIME/server.pid" ]]; then
    previous="$(<"$NBB_RUNTIME/server.pid")"
    if [[ "$previous" =~ ^[1-9][0-9]*$ && -r "/proc/$previous/cmdline" ]] &&
        tr '\0' '\n' < "/proc/$previous/cmdline" | rg -xq 'backend\.serve|backend\.main:app'; then
        echo "Platform already running. Use scripts/stop.sh before changing its listener settings."
        exit 0
    fi
fi
if [[ "${1:-}" == "--foreground" ]]; then
    printf '%s\n' "$$" >"$NBB_RUNTIME/server.pid"
    exec .venv/bin/python -m backend.serve 9>&-
fi
probe_host="${NBB_BIND:-0.0.0.0}"
if [[ "$probe_host" == "0.0.0.0" ]]; then
    probe_host="127.0.0.1"
fi
api_port="${NBB_API_PORT:-8000}"
frontend_port="${NBB_FRONTEND_PORT:-5173}"
pid=''
trap 'if [[ -n "$pid" ]]; then kill -TERM "$pid" 2>/dev/null || true; fi' EXIT
nohup .venv/bin/python -m backend.serve 9>&- >>"$NBB_RUNTIME/server.log" 2>&1 </dev/null &
pid=$!
printf '%s\n' "$pid" >"$NBB_RUNTIME/server.pid"
for attempt in {1..50}; do
    if ! kill -0 "$pid" 2>/dev/null; then
        echo "Startup failed. See $NBB_RUNTIME/server.log." >&2
        exit 1
    fi
    if .venv/bin/python - "$probe_host" "$api_port" "$frontend_port" 2>/dev/null <<'PY'
import sys
from urllib.request import ProxyHandler, build_opener

host, api_port, frontend_port = sys.argv[1:]
opener = build_opener(ProxyHandler({}))
for port, path in [(api_port, "/health"), (frontend_port, "/")]:
    with opener.open(f"http://{host}:{port}{path}", timeout=1):
        pass
PY
    then
        echo "Dashboard listener: ${NBB_BIND:-0.0.0.0}:$frontend_port"
        echo "API listener: ${NBB_BIND:-0.0.0.0}:$api_port"
        echo "Operator token file: $NBB_RUNTIME/operator.token"
        trap - EXIT
        exit 0
    fi
    sleep .2
done
echo "Startup timed out. See $NBB_RUNTIME/server.log." >&2
exit 1
