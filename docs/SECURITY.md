# Security and rollback

Run as the existing unprivileged automation user. The launcher accepts HTTP and WebSocket requests over loopback or from the private subnet directly connected to the configured LAN interface, using the actual socket addresses. Forwarded client headers cannot grant access. Apply `NBB_TRUSTED_CIDRS` to restrict access further. Keep both ports inside the trusted LAN and avoid public port forwarding. Direct HTTP uses the trusted LAN without transport encryption.

Use a private operator token, strict SSH host-key checking, and external Ansible credentials. The built-in authentication is intended for a single trusted operator account. Keep the original inventory and backup playbook restricted to that account. Captured IOS configurations may contain credentials, hashes, addressing, or other sensitive information. Protect the runtime directory and redact sensitive details before sharing screenshots or reports.

Recovery is limited to Ethernet0/1 and Ethernet0/2 on SW1, SW2, and SW3. The baseline, configured access mode, department VLAN, live port state and approved action determine eligibility. Management links, routers and switch uplinks are outside the mutation allowlist. The worker requires a verified backup before execution, serializes jobs and records failed or interrupted work. The playbook uses [Cisco IOS configuration tasks](https://docs.ansible.com/projects/ansible/latest/collections/cisco/ios/ios_config_module.html). Recovery changes the running configuration. Saving to startup configuration requires a separate operator decision.

## Rollback

1. In Automation Center, open the recovery job. Record its approval, pre-change capture ID, execution result, and observed verification state.
2. Download that capture in Backup Center. Verify its SHA-256 against the displayed value and inspect the exact target interface stanza through a trusted management session or the GNS3 console.
3. Restore only the reviewed pre-change lines using the lab's authorized device procedure. For a port that was originally shut down, confirm that the service impact of restoring shutdown is intended. For a VLAN repair, verify that the original VLAN and access-mode assumptions still apply before restoring them.
4. Run a fresh collection, compare against the pre-change capture, and independently test any endpoint connectivity required. Add the evidence to the incident. Review the startup configuration separately before saving any change.

If an Ansible recovery fails after starting execution, treat the device state as uncertain until a fresh observation confirms it. The platform records the failure and the pre-change backup for manual review.
