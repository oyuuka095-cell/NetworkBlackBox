import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend import endpoints, store


class EndpointMonitoringTest(unittest.TestCase):
    def test_ping_and_ios_parsing(self):
        data = endpoints.parse_ping(
            "3 packets transmitted, 2 received, 33.3333% packet loss\n"
            "rtt min/avg/max/mdev = 1.2/2.30/3.4/1.1 ms", 0
        )
        self.assertEqual(data, {"sent": 3, "received": 2, "loss_pct": 33.3, "rtt_ms": 2.3})
        self.assertIn("error", endpoints.parse_ping("ping: operation not permitted", 2))
        ports = endpoints.parse_ports([
            "Ethernet0/1 is administratively down, line protocol is down (disabled)",
            "Ethernet0/2 is up, line protocol is up (connected)",
            "Administrative Mode: static access\nAccess Mode VLAN: 20 (Finance)",
            "Administrative Mode: static access\nAccess Mode VLAN: 10 (Finance)",
        ])
        self.assertEqual(ports["Ethernet0/1"]["admin"], "down")
        self.assertEqual(ports["Ethernet0/1"]["vlan"], 20)
        self.assertEqual(ports["Ethernet0/2"]["admin"], "up")

    def test_evidence_gate(self):
        port = {"link": "up", "protocol": "up", "mode": "static access", "vlan": 10}
        self.assertEqual(endpoints.correlate({}, {}, 10)[0], "unknown")
        self.assertEqual(endpoints.correlate({"received": 0, "loss_streak": 1}, {}, 10)[0], "warning")
        self.assertEqual(endpoints.correlate({"received": 0, "loss_streak": 2}, {}, 10)[0], "failed")
        self.assertEqual(endpoints.correlate({"received": 0, "loss_streak": 2}, port, 10)[0], "failed")
        self.assertEqual(endpoints.correlate({"received": 3, "loss_pct": 0}, port, 10)[0], "healthy")
        self.assertEqual(endpoints.correlate({"received": 3, "loss_pct": 0}, {**port, "vlan": 20}, 10)[0], "warning")

    def test_timeline_debounces_and_records_recovery(self):
        configured = {"PC1": "192.168.10.11"}
        port = {"link": "up", "protocol": "up", "mode": "static access", "vlan": 10}
        loss = {"received": 0, "loss_pct": 100}
        success = {"received": 3, "loss_pct": 0}
        with tempfile.TemporaryDirectory() as directory, patch.object(store, "RUNTIME", Path(directory)):
            store.init()
            with store.database() as connection:
                connection.execute("INSERT INTO endpoint_ports VALUES(?,?,?)",
                                   ("SW1", store.now(), json.dumps({"Ethernet0/1": port})))
                endpoints.store_pings(connection, configured, {"PC1": loss})
                self.assertEqual(endpoints.snapshot(connection, configured)[0]["state"], "warning")
                for result in (loss, loss, {"error": "probe unavailable"}, loss, success, success):
                    endpoints.store_pings(connection, configured, {"PC1": result})
                recorded = store.rows(connection.execute("SELECT event,detail FROM timeline ORDER BY id"))
            self.assertEqual([entry["event"] for entry in recorded], ["Endpoint failure", "Endpoint recovery"])
            self.assertEqual(recorded[1]["detail"]["endpoint"], "PC1")
            with store.database() as connection:
                connection.execute("UPDATE endpoint_probes SET observed='2000-01-01T00:00:00+00:00'")
                self.assertEqual(endpoints.snapshot(connection, configured)[0]["state"], "unknown")
