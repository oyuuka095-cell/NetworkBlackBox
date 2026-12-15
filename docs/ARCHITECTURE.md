# Architecture

```mermaid
flowchart LR
    Browser["React, React Flow and Recharts"] -->|API and WebSocket| API["FastAPI"]
    API --> State[("SQLite observations, incidents, jobs and ledger")]
    API --> Worker["Serialized job runner"]
    Worker -->|Allowlisted plays| IOS["Five Cisco IOS devices"]
    Worker --> Baseline["Checksum-verified approved baselines"]
    Worker --> Captures["Private timestamped IOS backups"]
    Worker --> State
```

The application uses the existing Ansible executable and inventory. The observation play collects IOS facts, running configurations, interface state, switch VLANs, and router HSRP. The custom callback emits task outcomes and structured results. The worker stores backup version metadata and the evidence needed to explain each incident. It advances one job at a time across the five devices. Polling defaults to off and can be set to 300–86400 seconds. Identical normalized polling captures reuse the latest verified configuration file.

The baseline-backed rules fingerprint active incidents by device, signal and interface. A repeat signal updates the active incident evidence. Detection timestamps are the platform's first observations. A new switch port failure can be distinguished from a baseline shutdown. Administrative shutdown, link or protocol failure, access VLAN mismatch, HSRP transition, drift, backup failure, and automation failure are separate signals. The engine keeps incident closure under operator control.

A recovery approval binds to the evidence reviewed. The worker saves an integrity-checked pre-change capture and compares live port lines with the approval. Ansible rereads the port before execution. A subsequent collection verifies IOS link and protocol and the intended VLAN where applicable. Full incident recovery is recorded after an operator performs and documents an independent endpoint test.

The topology includes the automation server, unmanaged management switch, five managed devices and six endpoints. Router interface labels come from the approved configurations. The mapping of each switch uplink to a particular router requires lab confirmation. Color reflects available interface observations, while endpoint availability requires independent evidence.

SQLite and private backups live in `.runtime`. The normal server process binds to a single worker lock. Interrupted recoveries require operator review and a new approval. The WebSocket prompts the browser to refresh its data every five seconds, while device collection is controlled by the job queue.

The deployment listens on two ports in the same worker process. Port 5173 serves the Vite build and its same-origin API connections, while port 8000 serves FastAPI and authenticated Swagger UI. A shared network policy checks both listeners against the private subnet of the LAN interface. Device management connections continue to use Ubuntu's existing routing table.

The runner publishes task-start and task-result events to the job journal as Ansible emits them. The job UI refreshes that journal while work is in progress. Raw IOS output goes through the existing internal collection and backup pipeline. The displayed task journal contains task names, statuses, and redacted messages. Historical jobs continue to display their saved final results.

The digital twin uses lightweight SVG hardware and links. Healthy packet animation illustrates direction. The interface observations determine link state, and an IOS-verified recovery can establish switch carrier on an endpoint access link. Endpoint reachability has separate evidence. Reduced-motion preferences suppress particles and presentation transitions.

For PC1–PC6, Ubuntu checks the six exact addresses in `inventory/endpoints.json` every 30 seconds. A separate read-only IOS play reads Ethernet0/1 and Ethernet0/2 on each access switch about every 90 seconds. It shares the Ansible execution lock with the existing worker and does not enqueue recovery. Endpoint snapshots expose ICMP and IOS timestamps independently through authenticated HTTP state and WebSocket frames. The dashboard omits stale measurements from current health decisions.

A green endpoint requires full ICMP replies, an up/up access port, and its expected VLAN. Two consecutive completed batches with no ICMP replies mark a verified reachability failure from Ubuntu. Port and VLAN evidence explain whether IOS reports an access fault or is unavailable. Partial loss, a single failed batch, or conflicting evidence can indicate possible impact. Health remains unknown when neither source has sufficient evidence. SQLite records each confirmed failure and its next verified recovery once.
