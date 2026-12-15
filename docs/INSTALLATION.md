# Installation and deployment

Use the existing `.venv` and `ansible.cfg`. Node.js 22 and npm are suitable for rebuilding the frontend. Run from the project root.

```bash
.venv/bin/pip install -r backend/requirements.txt
(cd frontend && npm ci && npm run build)
./scripts/start.sh
```

If the configured collection path is empty, install the pinned lab collections:

```bash
ANSIBLE_LOCAL_TEMP=/tmp .venv/bin/ansible-galaxy collection install -p collections -r collections/nbb-requirements.yml
sha256sum -c baseline/checksums.sha256
```

Keep working SSH host keys in the service user's known hosts. Use the existing SSH agent or a private Ansible variables file owned by the service account, at mode 0600. Set `NBB_ANSIBLE_VARS` to the file's path before startup. Typical file keys include `ansible_password` or `ansible_private_key_file` and, when necessary, the existing enable settings. Treat that file as trusted Ansible configuration and keep it outside source control. SSH agent settings or changed environment values take effect after the platform restarts.

If the terminal backup used Ansible’s interactive password prompt for the same inventory account on all devices, provision that existing password from an interactive Ubuntu terminal:

```bash
cd /home/oyuka/NETWORK_BLACK_BOX
PYTHONPATH=. .venv/bin/python scripts/configure-ios-credentials.py
```

The helper reads the password without echo and creates `.runtime/ansible-vars.yml` with mode 0600. It preserves an existing file. The runner reads this default on the next job, so no restart is needed when the service uses the same runtime directory and no explicit `NBB_ANSIBLE_VARS` override. Use an agent or an external Ansible vars file for other authentication arrangements. Start a read-only collection in Automation Center and inspect the task results before approving any recovery.

The startup script opens the built dashboard on `0.0.0.0:5173` and FastAPI on `0.0.0.0:8000`. Both listeners share one worker and the same SQLite state. The browser uses relative URLs for API requests and WebSocket updates on the dashboard port. Change the polling interval in Settings after real collection succeeds. Set `NBB_RUNTIME` consistently for startup and shutdown to use a different state directory.

## Windows host

From the trusted LAN, open the dashboard at **http://192.168.0.42:5173** with the current DHCP lease. After signing in, API documentation is available at **http://192.168.0.42:8000/docs**. Local Ubuntu access uses `127.0.0.1` with the same ports. If DHCP changes the address or subnet, restart the platform and use the new address shown by `ip -4 -br addr show dev ens37`.

The platform reads the private subnet of `ens37` at startup. Requests to its LAN address must come from that directly connected subnet. Local loopback access is also available. Avoid router port forwarding or a public reverse proxy for these ports. Ubuntu's existing routes continue to carry Ansible traffic through `ens33` and internet traffic through `ens37`.

| Environment variable | Default | Purpose |
|---|---|---|
| `NBB_BIND` | `0.0.0.0` | IPv4 bind address for both listeners. Use `127.0.0.1` for loopback-only access. |
| `NBB_API_PORT` | `8000` | FastAPI and authenticated Swagger UI port |
| `NBB_FRONTEND_PORT` | `5173` | Built dashboard and its same-origin API port |
| `NBB_LAN_INTERFACE` | `ens37` | Interface from which the application reads LAN addresses and subnets |
| `NBB_TRUSTED_CIDRS` | Directly connected private subnet | Optional comma-separated IPv4 CIDRs to restrict access further, such as a Windows host's address with `/32`. |

Startup diagnostics are written to `.runtime/server.log`.

## Endpoint monitoring

The service uses Ubuntu's existing routes and the installed `ping` command. The six approved target addresses are in `inventory/endpoints.json`. They were verified by matching router ARP entries to the MAC addresses learned on the six access ports. If the lab addresses change, confirm the new mappings, update that file, and restart the platform. The switch and interface assignments follow the existing topology. Endpoint monitoring runs separately from the configurable general IOS polling interval.
