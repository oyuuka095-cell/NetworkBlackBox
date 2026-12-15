"""Serve the Vite build and API on two ports with a shared lab worker."""
import json
import os
import socket
import subprocess
from contextlib import ExitStack
from ipaddress import IPv4Address, IPv4Interface, IPv4Network

import uvicorn
from starlette.responses import PlainTextResponse

from .main import app

PRIVATE_LANS = tuple(IPv4Network(cidr) for cidr in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))


def interface_addresses(name):
    result = subprocess.run(
        ["ip", "-j", "-4", "addr", "show", "dev", name],
        check=True, capture_output=True, text=True, timeout=5,
    )
    addresses = [
        IPv4Interface(f"{item['local']}/{item['prefixlen']}")
        for link in json.loads(result.stdout)
        for item in link.get("addr_info", [])
        if item["family"] == "inet" and item["scope"] == "global"
    ]
    private = [address for address in addresses
               if any(address.network.subnet_of(network) for network in PRIVATE_LANS)]
    if not private:
        raise ValueError(f"{name} has no private LAN IPv4 subnet")
    return private


class LanAccess:
    def __init__(self, application, addresses, trusted, backend_port):
        self.application = application
        self.addresses = {address.ip: address.network for address in addresses}
        self.trusted = trusted
        self.backend_port = backend_port

    def permits(self, peer, destination):
        if peer is None or destination is None:
            return False
        source = IPv4Address(peer[0])
        local = IPv4Address(destination[0])
        if source.is_loopback and local.is_loopback:
            return True
        network = self.addresses.get(local)
        return (network is not None and source in network
                and (not self.trusted or any(source in subnet for subnet in self.trusted)))

    async def __call__(self, scope, receive, send):
        if scope["type"] not in {"http", "websocket"}:
            await self.application(scope, receive, send)
            return
        destination = scope.get("server")
        if not self.permits(scope.get("client"), destination):
            if scope["type"] == "websocket":
                await send({"type": "websocket.close", "code": 1008})
            else:
                await PlainTextResponse("Trusted LAN access required", status_code=403)(scope, receive, send)
            return
        path = scope["path"]
        if destination[1] == self.backend_port and not (
            path.startswith(("/api/", "/docs-assets/")) or path in {"/docs", "/health"}
        ):
            await PlainTextResponse("Not found", status_code=404)(scope, receive, send)
            return
        await self.application(scope, receive, send)


def serve():
    bind = os.environ.get("NBB_BIND", "0.0.0.0")
    backend_port = int(os.environ.get("NBB_API_PORT", "8000"))
    frontend_port = int(os.environ.get("NBB_FRONTEND_PORT", "5173"))
    if not all(0 < port < 65536 for port in (backend_port, frontend_port)) or backend_port == frontend_port:
        raise ValueError("Set two distinct, valid listener ports")
    addresses = [] if IPv4Address(bind).is_loopback else interface_addresses(os.environ.get("NBB_LAN_INTERFACE", "ens37"))
    trusted = [IPv4Network(cidr.strip()) for cidr in os.environ.get("NBB_TRUSTED_CIDRS", "").split(",")
               if cidr.strip()]
    server = uvicorn.Server(uvicorn.Config(
        LanAccess(app, addresses, trusted, backend_port),
        proxy_headers=False,
        timeout_graceful_shutdown=160,
    ))
    with ExitStack() as stack:
        listeners = []
        for name, port in (("API", backend_port), ("Frontend", frontend_port)):
            listener = stack.enter_context(socket.socket(socket.AF_INET, socket.SOCK_STREAM))
            listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            listener.bind((bind, port))
            listeners.append(listener)
            print(f"{name} listener: {bind}:{port}", flush=True)
        server.run(sockets=listeners)
        if not server.started:
            raise SystemExit(1)


if __name__ == "__main__":
    serve()
