# Troubleshooting

| Symptom | Check |
|---|---|
| `No authentication methods available` | Check the service user's SSH agent or configure a private Ansible vars file. The TCP port can respond while IOS tasks remain unavailable. |
| SSH host-key check failed | Verify the real device fingerprint through the GNS3 console and repair the service user's known-hosts entry. |
| `network_cli` or Cisco IOS module missing | Inspect `collections/ansible_collections` and use the pinned collection install in the installation guide if it is empty. |
| Device field reads Unknown | Collect the device, inspect task outcomes, then check inventory, management routing and authentication. |
| Diff says no capture | A successful running configuration collection and verified backup are required. |
| Recovery rejected | Inspect the approval hash, existing job, current port mode and checksum-protected baseline. Renew approval after reviewing fresh evidence. |
| IOS verification passed, incident still verifying | Run an independent endpoint test and record the actual outcome in Recovery Center. |
| UI loads on Ubuntu but not Windows | Verify the current `ens37` DHCP address, the client's subnet and any `NBB_TRUSTED_CIDRS` setting, and local firewall access to ports 5173 and 8000. |
| WebSocket reconnects repeatedly | Check the proxy's WebSocket upgrade, Host forwarding, certificate scheme, and operator session. |
| Platform startup fails | Inspect `.runtime/server.log` for a missing build, occupied port, wrong bind address, or another worker holding the runtime lock. |

To recheck the real lab without device writes:

```bash
PYTHONPATH=. .venv/bin/python scripts/live-check.py
```
