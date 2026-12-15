# Test report

## Live endpoint monitoring

The six endpoint mappings were verified by joining live router ARP and switch MAC tables. Two periodic snapshots from the actual lab arrived over the authenticated WebSocket, and Chromium verified endpoint details, healthy link animation, and the failure row. The frontend build and all 16 Python tests passed. A fixture verified failure deduplication and recovery logging.

| Endpoint | Address | ICMP replies | Mean response | Current IOS access-port evidence |
|---|---|---:|---:|---|
| PC1 | 192.168.10.11 | 3/3 | 24.169 ms | SW1 Ethernet0/1 up/up, VLAN 10 |
| PC2 | 192.168.10.12 | 3/3 | 24.185 ms | SW1 Ethernet0/2 up/up, VLAN 10 |
| PC3 | 192.168.20.11 | 3/3 | 24.153 ms | SW2 Ethernet0/1 up/up, VLAN 20 |
| PC4 | 192.168.20.12 | 3/3 | 23.506 ms | SW2 Ethernet0/2 up/up, VLAN 20 |
| PC5 | 192.168.30.11 | 0/3 | Unavailable | SW3 Ethernet0/1 collection timed out |
| PC6 | 192.168.30.12 | 0/3 | Unavailable | SW3 Ethernet0/2 collection timed out |

The Black Box Timeline recorded confirmed ICMP reachability failures for PC5 and PC6 as events 192 and 193. There was no observed live endpoint recovery during the final check. SW3 also returned no replies on its management address, so current switch-port state could not establish a root cause. The endpoint check used ICMP and IOS read-only commands, and all five approved baseline checksums matched.

## Network Black Box 2.0

- The TypeScript and Vite production build passed, and all 13 Python tests passed. The added runner test covers task progress and verifies that the journal excludes raw configuration payloads.
- Chromium authenticated against the running dashboard at the LAN URL and checked all twelve views, 13 topology devices, all three VLAN zones, the device drawer, presentation mode, dark and light themes, task output, reduced motion, and a 390-pixel mobile layout. A separate browser fixture exercised bidirectional healthy flow, stopped packets on failure, a potentially affected endpoint, fullscreen, and resumed flow after IOS port verification. Fixture data stayed in the test browser and never entered the production database.
- The existing backup playbook failed at the initial IOS task in a read-only check-mode run against R1. Its result matched the service's failure. Ansible Core 2.18.6, the project's Python environment and inventory, `ansible.cfg`, and installed Cisco and network collections were confirmed.
- Read-only service jobs 12–16 reached R1, R2, and SW1–SW3. Every job recorded task start and the real IOS SSH result, `No authentication methods available`. All five management endpoints responded to TCP probes. Configuration and interface telemetry remain unknown. A valid SSH agent or private IOS credential source is required to complete a successful collection and verify live recovery behavior.
- All five approved baseline checksums matched. The release was served on the existing LAN address and port.

## LAN deployment update

The updated suite passed 12 tests and the frontend build completed. Ubuntu showed both requested listeners on `0.0.0.0`. Requests to the `ens37` address loaded the dashboard and authenticated Swagger UI, and authenticated WebSocket updates succeeded. Both ports rejected requests to the management address and requests from the management subnet to the LAN address, including those supplying a forged forwarding header. Ubuntu's routing lookup selected `ens33` for all five GNS3 devices and `ens37` for the default route. Testing used Ubuntu as the client. A Windows browser was unavailable for this check.

## Local and application checks

| Check | Result |
|---|---|
| Python unit and FastAPI integration suite | 10 passed. Cases cover configuration normalization and diff, IOS interface/HSRP/VLAN parsing, incident deduplication, root-cause rules, authentication and allowlists, stale approval, backup integrity, fixture recovery verification, and analytics evidence. |
| React/TypeScript/Vite production build | Passed. TypeScript checked the React application and Vite emitted the application, topology, chart, and CSS assets. |
| Ansible playbook syntax | Both collection and recovery passed `ansible-playbook --syntax-check` with the installed Cisco collections. Ansible reported a deprecation warning for the existing Paramiko look-for-keys setting. |
| Baseline checksums | All five approved files still match the pre-existing manifest. |
| Actual HTTP and WebSocket | The Ubuntu service served the production assets, rejected unauthenticated data access, accepted valid operator authentication, and sent an authenticated WebSocket frame. |
| Browser automation | Headless Firefox did not expose its local automation listener. Interactive browser checks remain unverified. |
| Regression check for repeated recovery | Passed in the local fixture suite. Recovery preflight rejects a repeat request when the device already matches the desired configuration. Real IOS command idempotency requires an authenticated lab and approved test procedure. |

Run the local suite and rebuild:

```bash
.venv/bin/pip install -r backend/test-requirements.txt
.venv/bin/python -m unittest discover -s tests -v
(cd frontend && npm run build)
ANSIBLE_LOCAL_TEMP=/tmp .venv/bin/ansible-playbook --syntax-check playbooks/nbb_collect.yml
ANSIBLE_LOCAL_TEMP=/tmp .venv/bin/ansible-playbook --syntax-check playbooks/nbb_recover.yml
```

## Real GNS3 results

During the read-only integration check, TCP/22 responded on all five devices. Ansible failed at the first IOS task for each. The dashboard repeated the same read-only checks and persisted jobs 1–5.

| Device | TCP/22 probe from Ubuntu | IOS result |
|---|---|---|
| R1 | Reachable | No authentication methods available |
| R2 | Reachable | No authentication methods available |
| SW1 | Reachable | No authentication methods available |
| SW2 | Reachable | No authentication methods available |
| SW3 | Reachable | No authentication methods available |

SW1 Ethernet0/1's current configuration and PC1's connectivity remain unverified. Real backup collection, drift detection for the suspected SW1 incident, approved recovery, IOS idempotency and independent endpoint verification remain blocked on IOS authentication. No recovery was sent to any device. The mock tests ran against their own temporary database; their fixture outcomes do not appear in the dashboard.

Once authentication works, run the read-only lab check and collect SW1 in the platform. Only proceed to a real mutation after operator approval. To measure idempotency after a successful recovery, verify the desired running configuration and check that a repeat request reaches preflight and is rejected before the modifying task. For a CLI-level measurement, use a separately authorized lab test with the Cisco module in check mode and record the recap. Confirm PC1 reachability from the PC1 console.
