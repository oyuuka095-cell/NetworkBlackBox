import type { State, Event } from './types';

// All records below are synthetic examples, not captured device telemetry.
const fixture: {state: State; timeline: Event[]; configs: Record<string, string>; drifts: Record<string, {baseline: string; observed: string; diff: string[]; time: string; backup: number}>} = {
  "state": {
    "devices": [
      {
        "device": "R1",
        "ip": "192.168.99.1",
        "role": "Router",
        "state": "reachable",
        "observed": "2026-12-15T09:16:40Z",
        "data": {
          "facts": {
            "hostname": "R1",
            "platform": "Cisco IOS (illustrative)",
            "source": "Synthetic sample, not live telemetry"
          },
          "interfaces": {
            "GigabitEthernet0/0": {
              "link": "up",
              "protocol": "up"
            },
            "GigabitEthernet1/0": {
              "link": "up",
              "protocol": "up"
            },
            "GigabitEthernet2/0": {
              "link": "up",
              "protocol": "up"
            },
            "GigabitEthernet3/0": {
              "link": "up",
              "protocol": "up"
            }
          },
          "drift": false,
          "collected": true,
          "backup": 2,
          "hsrp": {
            "Gi1/0/10": "active",
            "Gi2/0/20": "active",
            "Gi3/0/30": "active"
          }
        }
      },
      {
        "device": "R2",
        "ip": "192.168.99.2",
        "role": "Router",
        "state": "reachable",
        "observed": "2026-12-15T09:16:44Z",
        "data": {
          "facts": {
            "hostname": "R2",
            "platform": "Cisco IOS (illustrative)",
            "source": "Synthetic sample, not live telemetry"
          },
          "interfaces": {
            "GigabitEthernet0/0": {
              "link": "up",
              "protocol": "up"
            },
            "GigabitEthernet1/0": {
              "link": "up",
              "protocol": "up"
            },
            "GigabitEthernet2/0": {
              "link": "up",
              "protocol": "up"
            },
            "GigabitEthernet3/0": {
              "link": "up",
              "protocol": "up"
            }
          },
          "drift": false,
          "collected": true,
          "backup": 4,
          "hsrp": {
            "Gi1/0/10": "standby",
            "Gi2/0/20": "standby",
            "Gi3/0/30": "standby"
          }
        }
      },
      {
        "device": "SW1",
        "ip": "192.168.10.254",
        "role": "Access switch",
        "state": "reachable",
        "observed": "2026-12-15T09:16:48Z",
        "data": {
          "facts": {
            "hostname": "SW1",
            "platform": "Cisco IOS (illustrative)",
            "source": "Synthetic sample, not live telemetry"
          },
          "interfaces": {
            "Ethernet0/0": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/1": {
              "link": "administratively down",
              "protocol": "down"
            },
            "Ethernet0/2": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/3": {
              "link": "up",
              "protocol": "up"
            }
          },
          "drift": true,
          "collected": true,
          "backup": 6,
          "vlans": "VLAN Name                             Status\n10   DEMO_DEPT_10                      active"
        }
      },
      {
        "device": "SW2",
        "ip": "192.168.20.254",
        "role": "Access switch",
        "state": "reachable",
        "observed": "2026-12-15T09:16:52Z",
        "data": {
          "facts": {
            "hostname": "SW2",
            "platform": "Cisco IOS (illustrative)",
            "source": "Synthetic sample, not live telemetry"
          },
          "interfaces": {
            "Ethernet0/0": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/1": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/2": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/3": {
              "link": "up",
              "protocol": "up"
            }
          },
          "drift": false,
          "collected": true,
          "backup": 8,
          "vlans": "VLAN Name                             Status\n20   DEMO_DEPT_20                      active"
        }
      },
      {
        "device": "SW3",
        "ip": "192.168.30.254",
        "role": "Access switch",
        "state": "reachable",
        "observed": "2026-12-15T09:16:56Z",
        "data": {
          "facts": {
            "hostname": "SW3",
            "platform": "Cisco IOS (illustrative)",
            "source": "Synthetic sample, not live telemetry"
          },
          "interfaces": {
            "Ethernet0/0": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/1": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/2": {
              "link": "up",
              "protocol": "up"
            },
            "Ethernet0/3": {
              "link": "up",
              "protocol": "up"
            }
          },
          "drift": false,
          "collected": true,
          "backup": 10,
          "vlans": "VLAN Name                             Status\n30   DEMO_DEPT_30                      active"
        }
      }
    ],
    "incidents": [
      {
        "id": 4,
        "device": "SW1",
        "kind": "admin_down",
        "port": "Ethernet0/1",
        "severity": "high",
        "status": "open",
        "opened": "2026-12-15T09:15:30Z",
        "last_seen": "2026-12-15T09:17:20Z",
        "resolved": null,
        "verified": null,
        "method": null,
        "evidence": {
          "cause": "Sample: IOS reports an administratively down access port.",
          "expected": [
            "no shutdown"
          ],
          "actual": [
            "shutdown"
          ],
          "confidence": "Illustrative scenario",
          "action": "enable"
        },
        "evidence_hash": "4820df573bcbc48a0ced89524d068aad21cb8acfdd9040d5b002ece527184f6c"
      },
      {
        "id": 3,
        "device": "SW1",
        "kind": "config_drift",
        "port": "",
        "severity": "medium",
        "status": "open",
        "opened": "2026-12-15T09:15:30Z",
        "last_seen": "2026-12-15T09:17:20Z",
        "resolved": null,
        "verified": null,
        "method": null,
        "evidence": {
          "cause": "Sample: running configuration differs from demo baseline.",
          "expected": "Approved baseline",
          "actual": "2 changed lines",
          "confidence": "Illustrative scenario",
          "action": null
        },
        "evidence_hash": "c571f34b0eaefcf0f8f0294b3109c3732f812f18b3abc0d03c9fe0ea9357cb73"
      },
      {
        "id": 2,
        "device": "SW3",
        "kind": "vlan_mismatch",
        "port": "Ethernet0/1",
        "severity": "high",
        "status": "resolved",
        "opened": "2026-12-15T09:05:00Z",
        "last_seen": "2026-12-15T09:07:00Z",
        "resolved": "2026-12-15T09:07:00Z",
        "verified": "2026-12-15T09:07:00Z",
        "method": "manual",
        "evidence": {
          "cause": "Sample incident: observed VLAN differed from expected VLAN.",
          "expected": "VLAN 30",
          "actual": "VLAN 20",
          "confidence": "Illustrative scenario",
          "action": "vlan"
        },
        "evidence_hash": "47fe4c98e78ff2d362e52a6e7202290eb76a24747f8f67753dc2a997da14e178"
      },
      {
        "id": 1,
        "device": "SW2",
        "kind": "admin_down",
        "port": "Ethernet0/2",
        "severity": "high",
        "status": "resolved",
        "opened": "2026-12-15T09:03:00Z",
        "last_seen": "2026-12-15T09:04:15Z",
        "resolved": "2026-12-15T09:04:15Z",
        "verified": "2026-12-15T09:04:15Z",
        "method": "automated",
        "evidence": {
          "cause": "Sample incident: access port was administratively shut down.",
          "expected": [
            "no shutdown"
          ],
          "actual": [
            "shutdown"
          ],
          "confidence": "Illustrative scenario",
          "action": "enable"
        },
        "evidence_hash": "9b69e4b2f5c62a7c51870cf2491c2d90e0509695127d4dd5677af749f2534676"
      }
    ],
    "jobs": [
      {
        "id": 12,
        "device": "SW3",
        "kind": "collect",
        "status": "succeeded",
        "created": "2026-12-15T09:16:31Z",
        "started": "2026-12-15T09:16:32Z",
        "finished": "2026-12-15T09:16:42Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:16:34Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:36Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:38Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect switch VLAN state",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:40Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 11,
        "device": "SW2",
        "kind": "collect",
        "status": "succeeded",
        "created": "2026-12-15T09:16:23Z",
        "started": "2026-12-15T09:16:24Z",
        "finished": "2026-12-15T09:16:33Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:16:25Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:27Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:29Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect switch VLAN state",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:31Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 10,
        "device": "SW1",
        "kind": "collect",
        "status": "succeeded",
        "created": "2026-12-15T09:16:15Z",
        "started": "2026-12-15T09:16:16Z",
        "finished": "2026-12-15T09:16:24Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:16:17Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:19Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:20Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect switch VLAN state",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:22Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 9,
        "device": "R2",
        "kind": "collect",
        "status": "succeeded",
        "created": "2026-12-15T09:16:07Z",
        "started": "2026-12-15T09:16:08Z",
        "finished": "2026-12-15T09:16:15Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:16:09Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:10Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:12Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect router HSRP state",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:13Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 8,
        "device": "R1",
        "kind": "collect",
        "status": "succeeded",
        "created": "2026-12-15T09:15:59Z",
        "started": "2026-12-15T09:16:00Z",
        "finished": "2026-12-15T09:16:06Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:16:01Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:02Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:03Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect router HSRP state",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:16:04Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 7,
        "device": "R2",
        "kind": "collect",
        "status": "failed",
        "created": "2026-12-15T09:07:59Z",
        "started": "2026-12-15T09:08:00Z",
        "finished": "2026-12-15T09:08:06Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:08:03Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "unreachable",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 0,
            "changed": 0,
            "failed": 0,
            "unreachable": 1
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 6,
        "device": "SW2",
        "kind": "recover",
        "status": "succeeded",
        "created": "2026-12-15T09:03:39Z",
        "started": "2026-12-15T09:03:40Z",
        "finished": "2026-12-15T09:04:07Z",
        "incident": 1,
        "progress": [
          {
            "time": "2026-12-15T09:03:45Z",
            "phase": "Preflight",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:03:50Z",
            "phase": "Preflight",
            "detail": {
              "task": "Validate approved endpoint port",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:03:56Z",
            "phase": "Recovery",
            "detail": {
              "task": "Restore approved enabled state",
              "status": "ok",
              "device": "SW2",
              "changed": true,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:04:01Z",
            "phase": "Verification",
            "detail": {
              "task": "Verify IOS interface state",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 1,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 5,
        "device": "SW3",
        "kind": "backup",
        "status": "succeeded",
        "created": "2026-12-15T09:01:39Z",
        "started": "2026-12-15T09:01:40Z",
        "finished": "2026-12-15T09:01:53Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:01:42Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:45Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:47Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect switch VLAN state",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:50Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "SW3",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 4,
        "device": "SW2",
        "kind": "backup",
        "status": "succeeded",
        "created": "2026-12-15T09:01:29Z",
        "started": "2026-12-15T09:01:30Z",
        "finished": "2026-12-15T09:01:42Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:01:32Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:34Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:37Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect switch VLAN state",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:39Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "SW2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 3,
        "device": "SW1",
        "kind": "backup",
        "status": "succeeded",
        "created": "2026-12-15T09:01:19Z",
        "started": "2026-12-15T09:01:20Z",
        "finished": "2026-12-15T09:01:31Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:01:22Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:24Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:26Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect switch VLAN state",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:28Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "SW1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 2,
        "device": "R2",
        "kind": "backup",
        "status": "succeeded",
        "created": "2026-12-15T09:01:09Z",
        "started": "2026-12-15T09:01:10Z",
        "finished": "2026-12-15T09:01:20Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:01:12Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:14Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:16Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect router HSRP state",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:18Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "R2",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      },
      {
        "id": 1,
        "device": "R1",
        "kind": "backup",
        "status": "succeeded",
        "created": "2026-12-15T09:00:59Z",
        "started": "2026-12-15T09:01:00Z",
        "finished": "2026-12-15T09:01:09Z",
        "incident": null,
        "progress": [
          {
            "time": "2026-12-15T09:01:01Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect IOS facts",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:03Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect running configuration and interfaces",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:05Z",
            "phase": "Collection",
            "detail": {
              "task": "Collect router HSRP state",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          },
          {
            "time": "2026-12-15T09:01:07Z",
            "phase": "Collection",
            "detail": {
              "task": "Store and verify configuration backup",
              "status": "ok",
              "device": "R1",
              "changed": false,
              "message": "Simulated example output; Ansible was not executed in this demo."
            }
          }
        ],
        "result": {
          "recap": {
            "ok": 4,
            "changed": 0,
            "failed": 0,
            "unreachable": 0
          },
          "diagnostics": "DEMO: synthetic Ansible task examples, not execution evidence."
        }
      }
    ],
    "backups": [
      {
        "id": 10,
        "device": "SW3",
        "created": "2026-12-15T09:16:16Z",
        "sha256": "7faa2745515191e94574c78c316ac408b225ae1f6a0bc95adb80c676a9295af8",
        "reason": "demo_snapshot"
      },
      {
        "id": 9,
        "device": "SW3",
        "created": "2026-12-15T09:01:16Z",
        "sha256": "7faa2745515191e94574c78c316ac408b225ae1f6a0bc95adb80c676a9295af8",
        "reason": "demo_baseline"
      },
      {
        "id": 8,
        "device": "SW2",
        "created": "2026-12-15T09:16:12Z",
        "sha256": "3e331e52ecde787dd26785a82cc9e0ceea9f3435af284b4d535e111e643d9bce",
        "reason": "demo_snapshot"
      },
      {
        "id": 7,
        "device": "SW2",
        "created": "2026-12-15T09:01:12Z",
        "sha256": "3e331e52ecde787dd26785a82cc9e0ceea9f3435af284b4d535e111e643d9bce",
        "reason": "demo_baseline"
      },
      {
        "id": 6,
        "device": "SW1",
        "created": "2026-12-15T09:16:08Z",
        "sha256": "d89f264974dfd896de24e49281e26dcba0b36212e11700b72cc569da36caa436",
        "reason": "demo_snapshot"
      },
      {
        "id": 5,
        "device": "SW1",
        "created": "2026-12-15T09:01:08Z",
        "sha256": "17194db959065a968b2d31cfec5f4048d28502d663178f8c391baae0ef79abb9",
        "reason": "demo_baseline"
      },
      {
        "id": 4,
        "device": "R2",
        "created": "2026-12-15T09:16:04Z",
        "sha256": "8200469063c0c1eea63a6961bcfcb7a2f8b89c1cdb7d9bc7d7bcc3469719c6ee",
        "reason": "demo_snapshot"
      },
      {
        "id": 3,
        "device": "R2",
        "created": "2026-12-15T09:01:04Z",
        "sha256": "8200469063c0c1eea63a6961bcfcb7a2f8b89c1cdb7d9bc7d7bcc3469719c6ee",
        "reason": "demo_baseline"
      },
      {
        "id": 2,
        "device": "R1",
        "created": "2026-12-15T09:16:00Z",
        "sha256": "bb307d5f8c1ebcac65d707f461e190edb1c0d9c3510c2af1f46b55af4556126c",
        "reason": "demo_snapshot"
      },
      {
        "id": 1,
        "device": "R1",
        "created": "2026-12-15T09:01:00Z",
        "sha256": "bb307d5f8c1ebcac65d707f461e190edb1c0d9c3510c2af1f46b55af4556126c",
        "reason": "demo_baseline"
      }
    ],
    "events": [
      {
        "id": 31,
        "device": "SW3",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:42Z",
        "event": "Job completed",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 12,
          "status": "succeeded"
        }
      },
      {
        "id": 30,
        "device": "SW2",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:33Z",
        "event": "Job completed",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 11,
          "status": "succeeded"
        }
      },
      {
        "id": 29,
        "device": "SW3",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:31Z",
        "event": "Job queued",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 12,
          "kind": "collect"
        }
      },
      {
        "id": 28,
        "device": "SW1",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:24Z",
        "event": "Job completed",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 10,
          "status": "succeeded"
        }
      },
      {
        "id": 27,
        "device": "SW2",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:23Z",
        "event": "Job queued",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 11,
          "kind": "collect"
        }
      },
      {
        "id": 26,
        "device": "SW1",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:15Z",
        "event": "Job queued",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 10,
          "kind": "collect"
        }
      },
      {
        "id": 25,
        "device": "R2",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:15Z",
        "event": "Job completed",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 9,
          "status": "succeeded"
        }
      },
      {
        "id": 24,
        "device": "R2",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:07Z",
        "event": "Job queued",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 9,
          "kind": "collect"
        }
      },
      {
        "id": 23,
        "device": "R1",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:16:06Z",
        "event": "Job completed",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 8,
          "status": "succeeded"
        }
      },
      {
        "id": 22,
        "device": "R1",
        "incident": null,
        "severity": null,
        "time": "2026-12-15T09:15:59Z",
        "event": "Job queued",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "job": 8,
          "kind": "collect"
        }
      },
      {
        "id": 21,
        "device": "SW1",
        "incident": 3,
        "severity": "medium",
        "time": "2026-12-15T09:15:40Z",
        "event": "Configuration changed",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "description": "Example diff includes shutdown on access port."
        }
      },
      {
        "id": 20,
        "device": "SW1",
        "incident": 4,
        "severity": "high",
        "time": "2026-12-15T09:15:30Z",
        "event": "Detected",
        "detail": {
          "source": "SYNTHETIC DEMO",
          "kind": "admin_down",
          "port": "Ethernet0/1",
          "cause": "Sample: IOS reports an administratively down access port.",
          "expected": [
            "no shutdown"
          ],
          "actual": [
            "shutdown"
          ],
          "confidence": "Illustrative scenario",
          "action": "enable"
        }
      }
    ],
    "poll_seconds": 300,
    "endpoints": [
      {
        "endpoint": "PC1",
        "ip": "192.168.10.11",
        "device": "SW1",
        "interface": "Ethernet0/1",
        "expected_vlan": 10,
        "state": "failed",
        "reason": "Sample: access port administratively down; no ICMP replies.",
        "checked": "2026-12-15T09:17:20Z",
        "port_checked": "2026-12-15T09:17:10Z",
        "icmp_current": true,
        "port_current": true,
        "icmp": {
          "sent": 3,
          "received": 0,
          "loss_pct": 100,
          "rtt_ms": null
        },
        "port": {
          "link": "administratively down",
          "protocol": "down",
          "admin": "down",
          "vlan": 10,
          "mode": "static access"
        }
      },
      {
        "endpoint": "PC2",
        "ip": "192.168.10.12",
        "device": "SW1",
        "interface": "Ethernet0/2",
        "expected_vlan": 10,
        "state": "healthy",
        "reason": "Sample: ICMP replies and matching access-port state.",
        "checked": "2026-12-15T09:17:20Z",
        "port_checked": "2026-12-15T09:17:10Z",
        "icmp_current": true,
        "port_current": true,
        "icmp": {
          "sent": 3,
          "received": 3,
          "loss_pct": 0,
          "rtt_ms": 1.04
        },
        "port": {
          "link": "up",
          "protocol": "up",
          "admin": "up",
          "vlan": 10,
          "mode": "static access"
        }
      },
      {
        "endpoint": "PC3",
        "ip": "192.168.20.11",
        "device": "SW2",
        "interface": "Ethernet0/1",
        "expected_vlan": 20,
        "state": "healthy",
        "reason": "Sample: ICMP replies and matching access-port state.",
        "checked": "2026-12-15T09:17:20Z",
        "port_checked": "2026-12-15T09:17:10Z",
        "icmp_current": true,
        "port_current": true,
        "icmp": {
          "sent": 3,
          "received": 3,
          "loss_pct": 0,
          "rtt_ms": 1.06
        },
        "port": {
          "link": "up",
          "protocol": "up",
          "admin": "up",
          "vlan": 20,
          "mode": "static access"
        }
      },
      {
        "endpoint": "PC4",
        "ip": "192.168.20.12",
        "device": "SW2",
        "interface": "Ethernet0/2",
        "expected_vlan": 20,
        "state": "healthy",
        "reason": "Sample: ICMP replies and matching access-port state.",
        "checked": "2026-12-15T09:17:20Z",
        "port_checked": "2026-12-15T09:17:10Z",
        "icmp_current": true,
        "port_current": true,
        "icmp": {
          "sent": 3,
          "received": 3,
          "loss_pct": 0,
          "rtt_ms": 1.16
        },
        "port": {
          "link": "up",
          "protocol": "up",
          "admin": "up",
          "vlan": 20,
          "mode": "static access"
        }
      },
      {
        "endpoint": "PC5",
        "ip": "192.168.30.11",
        "device": "SW3",
        "interface": "Ethernet0/1",
        "expected_vlan": 30,
        "state": "healthy",
        "reason": "Sample: ICMP replies and matching access-port state.",
        "checked": "2026-12-15T09:17:20Z",
        "port_checked": "2026-12-15T09:17:10Z",
        "icmp_current": true,
        "port_current": true,
        "icmp": {
          "sent": 3,
          "received": 3,
          "loss_pct": 0,
          "rtt_ms": 1.18
        },
        "port": {
          "link": "up",
          "protocol": "up",
          "admin": "up",
          "vlan": 30,
          "mode": "static access"
        }
      },
      {
        "endpoint": "PC6",
        "ip": "192.168.30.12",
        "device": "SW3",
        "interface": "Ethernet0/2",
        "expected_vlan": 30,
        "state": "healthy",
        "reason": "Sample: ICMP replies and matching access-port state.",
        "checked": "2026-12-15T09:17:20Z",
        "port_checked": "2026-12-15T09:17:10Z",
        "icmp_current": true,
        "port_current": true,
        "icmp": {
          "sent": 3,
          "received": 3,
          "loss_pct": 0,
          "rtt_ms": 1.28
        },
        "port": {
          "link": "up",
          "protocol": "up",
          "admin": "up",
          "vlan": 30,
          "mode": "static access"
        }
      }
    ]
  },
  "timeline": [
    {
      "id": 31,
      "device": "SW3",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:42Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 12,
        "status": "succeeded"
      }
    },
    {
      "id": 30,
      "device": "SW2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:33Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 11,
        "status": "succeeded"
      }
    },
    {
      "id": 29,
      "device": "SW3",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:31Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 12,
        "kind": "collect"
      }
    },
    {
      "id": 28,
      "device": "SW1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:24Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 10,
        "status": "succeeded"
      }
    },
    {
      "id": 27,
      "device": "SW2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:23Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 11,
        "kind": "collect"
      }
    },
    {
      "id": 26,
      "device": "SW1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:15Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 10,
        "kind": "collect"
      }
    },
    {
      "id": 25,
      "device": "R2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:15Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 9,
        "status": "succeeded"
      }
    },
    {
      "id": 24,
      "device": "R2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:07Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 9,
        "kind": "collect"
      }
    },
    {
      "id": 23,
      "device": "R1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:16:06Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 8,
        "status": "succeeded"
      }
    },
    {
      "id": 22,
      "device": "R1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:15:59Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 8,
        "kind": "collect"
      }
    },
    {
      "id": 21,
      "device": "SW1",
      "incident": 3,
      "severity": "medium",
      "time": "2026-12-15T09:15:40Z",
      "event": "Configuration changed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "description": "Example diff includes shutdown on access port."
      }
    },
    {
      "id": 20,
      "device": "SW1",
      "incident": 4,
      "severity": "high",
      "time": "2026-12-15T09:15:30Z",
      "event": "Detected",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "kind": "admin_down",
        "port": "Ethernet0/1",
        "cause": "Sample: IOS reports an administratively down access port.",
        "expected": [
          "no shutdown"
        ],
        "actual": [
          "shutdown"
        ],
        "confidence": "Illustrative scenario",
        "action": "enable"
      }
    },
    {
      "id": 19,
      "device": "SW1",
      "incident": 3,
      "severity": "medium",
      "time": "2026-12-15T09:15:30Z",
      "event": "Detected",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "kind": "config_drift",
        "port": "",
        "cause": "Sample: running configuration differs from demo baseline.",
        "expected": "Approved baseline",
        "actual": "2 changed lines",
        "confidence": "Illustrative scenario",
        "action": null
      }
    },
    {
      "id": 18,
      "device": "R2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:08:06Z",
      "event": "Job failed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 7,
        "status": "failed"
      }
    },
    {
      "id": 17,
      "device": "R2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:07:59Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 7,
        "kind": "collect"
      }
    },
    {
      "id": 16,
      "device": "SW3",
      "incident": 2,
      "severity": "high",
      "time": "2026-12-15T09:07:00Z",
      "event": "Verified",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "method": "manual",
        "note": "Sample endpoint check"
      }
    },
    {
      "id": 15,
      "device": "SW3",
      "incident": 2,
      "severity": "high",
      "time": "2026-12-15T09:05:00Z",
      "event": "Detected",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "kind": "vlan_mismatch",
        "port": "Ethernet0/1",
        "cause": "Sample incident: observed VLAN differed from expected VLAN.",
        "expected": "VLAN 30",
        "actual": "VLAN 20",
        "confidence": "Illustrative scenario",
        "action": "vlan"
      }
    },
    {
      "id": 14,
      "device": "SW2",
      "incident": 1,
      "severity": "high",
      "time": "2026-12-15T09:04:15Z",
      "event": "Verified",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "method": "automated",
        "note": "Sample endpoint check"
      }
    },
    {
      "id": 13,
      "device": "SW2",
      "incident": 1,
      "severity": null,
      "time": "2026-12-15T09:04:07Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 6,
        "status": "succeeded"
      }
    },
    {
      "id": 12,
      "device": "SW2",
      "incident": 1,
      "severity": null,
      "time": "2026-12-15T09:03:39Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 6,
        "kind": "recover"
      }
    },
    {
      "id": 11,
      "device": "SW2",
      "incident": 1,
      "severity": "high",
      "time": "2026-12-15T09:03:00Z",
      "event": "Detected",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "kind": "admin_down",
        "port": "Ethernet0/2",
        "cause": "Sample incident: access port was administratively shut down.",
        "expected": [
          "no shutdown"
        ],
        "actual": [
          "shutdown"
        ],
        "confidence": "Illustrative scenario",
        "action": "enable"
      }
    },
    {
      "id": 10,
      "device": "SW3",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:53Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 5,
        "status": "succeeded"
      }
    },
    {
      "id": 9,
      "device": "SW2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:42Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 4,
        "status": "succeeded"
      }
    },
    {
      "id": 8,
      "device": "SW3",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:39Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 5,
        "kind": "backup"
      }
    },
    {
      "id": 7,
      "device": "SW1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:31Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 3,
        "status": "succeeded"
      }
    },
    {
      "id": 6,
      "device": "SW2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:29Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 4,
        "kind": "backup"
      }
    },
    {
      "id": 5,
      "device": "R2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:20Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 2,
        "status": "succeeded"
      }
    },
    {
      "id": 4,
      "device": "SW1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:19Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 3,
        "kind": "backup"
      }
    },
    {
      "id": 3,
      "device": "R2",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:09Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 2,
        "kind": "backup"
      }
    },
    {
      "id": 2,
      "device": "R1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:01:09Z",
      "event": "Job completed",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 1,
        "status": "succeeded"
      }
    },
    {
      "id": 1,
      "device": "R1",
      "incident": null,
      "severity": null,
      "time": "2026-12-15T09:00:59Z",
      "event": "Job queued",
      "detail": {
        "source": "SYNTHETIC DEMO",
        "job": 1,
        "kind": "backup"
      }
    }
  ],
  "configs": {
    "1": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R1\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "2": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R1\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "3": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R2\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "4": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R2\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "5": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW1\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "6": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW1\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 10\n shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "7": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW2\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "8": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW2\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "9": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW3\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
    "10": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW3\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n"
  },
  "drifts": {
    "1": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R1\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R1\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:01:00Z",
      "backup": 1
    },
    "2": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R1\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R1\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:16:00Z",
      "backup": 2
    },
    "3": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R2\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R2\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:01:04Z",
      "backup": 3
    },
    "4": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R2\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname R2\ninterface GigabitEthernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface GigabitEthernet1/0\n description DEMO interface 1\n no shutdown\n!\ninterface GigabitEthernet2/0\n description DEMO interface 2\n no shutdown\n!\ninterface GigabitEthernet3/0\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:16:04Z",
      "backup": 4
    },
    "5": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW1\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW1\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:01:08Z",
      "backup": 5
    },
    "6": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW1\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW1\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 10\n shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 10\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [
        "--- approved-demo",
        "+++ observed-demo",
        "@@ -8,7 +8,7 @@",
        "  description DEMO interface 1",
        "  switchport mode access",
        "  switchport access vlan 10",
        "- no shutdown",
        "+ shutdown",
        " !",
        " interface Ethernet0/2",
        "  description DEMO interface 2"
      ],
      "time": "2026-12-15T09:16:08Z",
      "backup": 6
    },
    "7": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW2\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW2\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:01:12Z",
      "backup": 7
    },
    "8": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW2\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW2\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 20\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:16:12Z",
      "backup": 8
    },
    "9": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW3\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW3\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:01:16Z",
      "backup": 9
    },
    "10": {
      "baseline": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW3\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "observed": "! SYNTHETIC DEMO CONFIGURATION — NOT A LIVE BACKUP\nhostname SW3\ninterface Ethernet0/0\n description DEMO interface 0\n no shutdown\n!\ninterface Ethernet0/1\n description DEMO interface 1\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/2\n description DEMO interface 2\n switchport mode access\n switchport access vlan 30\n no shutdown\n!\ninterface Ethernet0/3\n description DEMO interface 3\n no shutdown\n!\nend\n",
      "diff": [],
      "time": "2026-12-15T09:16:16Z",
      "backup": 10
    }
  }
};
export default fixture;
