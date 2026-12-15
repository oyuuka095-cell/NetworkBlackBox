# NETBLACKBOX — Laboratory evidence

Real screenshots extracted from the supplied laboratory report and selected readable crops. Architecture is a conceptual project diagram, not a live capture. The pack is intended to merge into the existing NETBLACKBOX repository; it does not overwrite the project README or source code.

## Architecture and topology

- [System architecture](docs/architecture/ARCHITECTURE_DIAGRAM.md)
- [GNS3 topology and IP addressing](docs/topology/IP_ADDRESSING.md)
- [Dashboard screenshots](screenshots/)
- [Portable GNS3 project — add locally](gns3/README.md)

## Experiment index

| Experiment | Subject | Evidence and limitations |
|---|---|---|
| [EXP-00](evidence/EXP-00/README.md) | Environment validation | Ubuntu, Python, Ansible and application listener evidence. |
| [EXP-01](evidence/EXP-01/README.md) | Network connectivity | Management reachability and selected inter-VLAN and HSRP checks. Initial transient timeouts may occur; no claim of zero loss for every inter-VLAN run. |
| [EXP-02](evidence/EXP-02/README.md) | Automated configuration backup | Five devices backed up, execution 16.092 s; five baseline checksum checks shown as OK. |
| [EXP-03](evidence/EXP-03/README.md) | Unauthorized configuration drift | CLI diff and dashboard show the unexpected description change. |
| [EXP-04](evidence/EXP-04/README.md) | Fault detection | SW1 Ethernet0/1 shutdown, PC1 ping fails. |
| [EXP-05](evidence/EXP-05/README.md) | Controlled recovery | Recovery job succeeded; endpoint pings show gateway responses and resumed inter-VLAN replies after initial timeouts. |
| [EXP-06](evidence/EXP-06/README.md) | HSRP failover | R2 changes to Active for Group 10; ICMP timeouts observed. Recovery duration not measured. |
| [EXP-07](evidence/EXP-07/README.md) | VLAN mismatch and recovery | VLAN 10 expected, VLAN 20 observed; recovery job succeeded. Endpoint verification evidence is incomplete. |
| [EXP-08](evidence/EXP-08/README.md) | Device offline | Four of five devices reachable; SW3 collection timed out. |
| [EXP-09](evidence/EXP-09/README.md) | Ansible repeat execution | Final run reports changed=0 and failed=0; backup hash comparison. This validates repeatability of the observed backup job. |
| [EXP-10](evidence/EXP-10/README.md) | Manual versus automated recovery | Manual recovery ping evidence is provided. The report records 45.53 s manually; automated recovery duration was not recorded, so no quantitative speedup is claimed. |
| [EXP-11](evidence/EXP-11/README.md) | Final validation | The user’s terminal file listing shows reports/EXP11/final_connectivity.log. Its content has not been verified here; add the reviewed local log and final status evidence. |

## Before publishing

Review screenshots and log files for confidential information. Verify the actual inventory, remove credentials, and do not commit licensed device images. The GNS3 project, the final exported PPTX, and raw logs from the Ubuntu project must be added from the user’s computer. This archive is an evidence supplement, not the complete source repository.
