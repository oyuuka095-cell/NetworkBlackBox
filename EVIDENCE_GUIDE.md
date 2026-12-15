# Academic screenshot guide

Capture evidence from the real lab. Retain the visible device name, timestamps, incident IDs and job IDs across related screenshots. Remove tokens, credentials, and unrelated raw configuration before submitting images. If collection or recovery fails, capture the actual failure and identify the missing verification in the report.

## 2.0 presentation sequence

1. On **Overview**, capture the network availability gauge, configuration coverage, and compact map with the displayed collection or attempt timestamp. Save as `2.0-01-network-overview.png`.
2. Open **Live Network Topology**, select **Fit to screen**, and capture the three department zones, interface labels, state legend, and illustrative-packet caption. Open the SW1 drawer for a second view. Save as `2.0-02-digital-twin.png` and `2.0-03-device-drawer.png`.
3. Choose **Presentation**, toggle to the light theme, then use **Fullscreen topology**. Capture the projector view as `2.0-04-presentation.png`.
4. In **Automation Center**, select the latest collection for SW1. Capture the task progression, exit status, and IOS output panel as `2.0-05-live-pipeline.png`. If authentication fails, retain the actual failure message in the screenshot.
5. When IOS collection succeeds, capture **Configuration Drift** with numbered configuration lines. If authorized recovery subsequently passes IOS verification, record the live twin's verified link, its incident timeline, and independently verified endpoint evidence. Save as `2.0-06-config-diff.png` and `2.0-07-verified-recovery.png`.

For a video demonstration, the topology caption should stay visible when showing packet animations. A screenshot taken during failed collection can document unknown links and the pipeline error without implying a successful recovery.

For endpoint evidence, open **Live Network Topology** and select a PC. Capture its IP, packet loss, mean response time, last ICMP check, switch, port state, and VLAN as `endpoint-01-live-monitor.png`. In **Black Box Timeline**, capture the actual endpoint failure or recovery row and its timestamp as `endpoint-02-timeline.png`. A recovery screenshot requires an observed return to healthy status.

| Filename | Where and what to capture |
|---|---|
| `01-overview.png` | Overview after a collection. Include the device health table, active incident metrics, and expected unknown values. |
| `02-topology.png` | Live Network Topology using fit view. Include Ubuntu, management switch, both routers, three departmental switches, all six PCs, and the legend. |
| `03-device-management.png` | Device Management with SW1 information open. Show the management address, timestamp, and interface table. |
| `04-incident-detection.png` | Incident Center with SW1 Ethernet0/1 selected if detected. Capture severity, status, and detection time. |
| `05-configuration-drift.png` | Configuration Drift, SW1, latest live version. Capture the interface stanza with the added `shutdown` line when observed. |
| `06-root-cause-analysis.png` | Root Cause Analysis on the same incident. Include expected and observed evidence, confidence, and recommendation. |
| `07-backup-integrity.png` | Backup Center after pre-change collection. Include the SW1 version, capture time, and SHA-256. |
| `08-recovery-approval.png` | Recovery Center with the explicit approval panel open before submitting. Include device, interface and proposed operation. |
| `09-ansible-execution.png` | Automation Center with the recovery job open. Include job ID, execution task outcomes, recap, duration and timestamps. |
| `10-post-recovery-ios.png` | Recovery job verification showing the collected link and line protocol and independent endpoint verification requirement. |
| `11-endpoint-verification.png` | PC1’s GNS3 console showing the actual test command and result. Use the department gateway or another documented test target. |
| `12-black-box-timeline.png` | Black Box Timeline filtered to the incident ID. Include approval, execution, verification, and closure if recorded. |
| `13-analytics.png` | Analytics and Reports showing the recorded sample counts and observed metrics. |
| `14-local-tests.png` | Terminal after running unittest and the frontend build. Include commands, exit results and the distinction between fixtures and live integration. |
| `15-live-connectivity.png` | Terminal running the live-check script. Include observed TCP and Ansible results for the five devices. |
| `16-settings.png` | Settings with the current poll interval and explanation language visible. |
| `17-incident-report.pdf` | Incident detail’s print action. Save as PDF using the browser’s print dialog. |
