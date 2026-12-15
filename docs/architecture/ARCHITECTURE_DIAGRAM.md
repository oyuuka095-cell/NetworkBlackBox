# NETBLACKBOX — System architecture

![Architecture overview](NETBLACKBOX_Architecture.png)

```mermaid
flowchart LR
    UI["Web dashboard<br/>React / Vite"] -->|"HTTP API"| API["Backend API<br/>Python / FastAPI"]
    API -->|"Run playbooks"| ANS["Ansible automation engine"]
    ANS -->|"SSH / network_cli"| CISCO["R1, R2, SW1, SW2, SW3"]
    CISCO -->|"Configuration and device state"| ANS
    ANS -->|"Execution results"| API
    API <-->|"Snapshots, hashes, incidents and jobs"| DATA["Evidence storage"]
```

This conceptual architecture is derived from the project presentation. Consult the source code and the existing `docs/ARCHITECTURE.md` for actual implementation details.
