# Network Black Box

Network Black Box is an operations console for the existing five-device Cisco IOS GNS3 lab. It collects live observations with Ansible, compares running configurations to approved baselines, and records incident and recovery evidence in SQLite. The React interface includes twelve operational views, a topology map, a notification drawer, light and dark themes, and Mongolian explanations.

The 2.0 dashboard adds an interactive network digital twin, presentation mode, and a live Ansible task journal. Its packet animations illustrate direction on healthy links. The status colors and operational metrics come from observations and incident records.

## Start

From this directory, with a built frontend and the backend dependencies installed:

```bash
./scripts/start.sh
./scripts/stop.sh
```

Open **http://127.0.0.1:5173** on Ubuntu or **http://192.168.0.42:5173** from the trusted Windows LAN while that DHCP lease is active. Sign in using the value in `.runtime/operator.token`, then open **http://192.168.0.42:8000/docs** for authenticated API documentation. See the [installation guide](docs/INSTALLATION.md) for network settings and DHCP address changes.

## Operate

1. In Automation Center, choose SW1 or all managed devices and select **Collect network state**.
2. Read **Open job** for Ansible tasks, the exit status, recap and duration. In Device Management, verify the observation timestamp.
3. For an observed drift, open Configuration Drift and select the device. Open the related incident in Root Cause Analysis to review the baseline, actual state, and recommendation.
4. In Recovery Center, review the action and select **Approve and queue** only when the proposed change is authorized. The workflow captures a backup and checks for stale approval before touching the port.
5. Once IOS reports the interface and line protocol up, test connectivity from the endpoint. Record the successful result with its target in the incident to complete verified recovery.
6. Review the Black Box Timeline. Use CSV and print actions for academic evidence.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Installation and deployment](docs/INSTALLATION.md)
- [API](docs/API.md)
- [Security and rollback](docs/SECURITY.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Test report](docs/TEST_REPORT.md)
- [Academic evidence guide](EVIDENCE_GUIDE.md)
