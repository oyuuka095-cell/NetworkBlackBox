# NETBLACKBOX
### Network Incident Intelligence & Automated Recovery

**Ansible + Problem + Solution + Test = Startup**

NETBLACKBOX is a network automation and incident
investigation platform inspired by aircraft black boxes.

## System Architecture

![Architecture](docs/architecture/NETBLACKBOX_Architecture.png)

## Network Topology

![GNS3 Topology](docs/topology/GNS3_Topology.png)

## Monitoring Dashboard

![Dashboard](screenshots/01_Network_Overview.png)

## Core Features

- Network monitoring and device management
- Ansible configuration backup
- Configuration drift detection
- Root cause analysis
- Incident history and evidence collection
- Human-approved automated recovery
- SHA-256 integrity verification
- HSRP failover monitoring

## Technology Stack

| Component | Technology |
|---|---|
| Automation | Ansible |
| Backend | Python / FastAPI |
| Frontend | React / Vite |
| Network | Cisco IOS / IOU |
| Virtualization | GNS3 / VMware |
| Integrity | SHA-256 |
| Transport | SSH / HTTP API |

## Laboratory Experiments

| Experiment | Description |
|---|---|
| [EXP-00](evidence/EXP-00/) | Environment validation |
| [EXP-01](evidence/EXP-01/) | Network connectivity |
| [EXP-02](evidence/EXP-02/) | Automated backup |
| [EXP-03](evidence/EXP-03/) | Configuration drift |
| [EXP-04](evidence/EXP-04/) | Fault detection |
| [EXP-05](evidence/EXP-05/) | Automated recovery |
| [EXP-06](evidence/EXP-06/) | HSRP failover |
| [EXP-07](evidence/EXP-07/) | VLAN mismatch |
| [EXP-08](evidence/EXP-08/) | Device offline detection |
| [EXP-09](evidence/EXP-09/) | Idempotency |
| [EXP-10](evidence/EXP-10/) | Recovery comparison |
| [EXP-11](evidence/EXP-11/) | Final validation |

[View experiment evidence](EVIDENCE_INDEX.md)

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Installation](docs/INSTALLATION.md)
- [IP addressing](docs/topology/IP_ADDRESSING.md)
- [Quick start](docs/QUICK_START.md)
- [API documentation](docs/API.md)

## Project Status

Laboratory prototype. Production deployment and full
end-to-end validation require further testing.

