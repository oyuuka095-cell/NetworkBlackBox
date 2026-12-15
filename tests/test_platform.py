"""Local tests. IOS collection and mutation are mocked where noted."""
import json
import sys
import tempfile
import asyncio
import unittest
from pathlib import Path
from unittest.mock import patch

from httpx import ASGITransport, AsyncClient

from backend import endpoints, main, runner, service, store
from backend.rules import active_vlans, baseline, changes, diagnose, hsrp_states, interface_states, ports

PORT = "Ethernet0/1"
BASE = baseline("SW1")
SHUT = BASE.replace("interface Ethernet0/1\n", "interface Ethernet0/1\n shutdown\n", 1)


class RulesTest(unittest.TestCase):
    def test_runner_progress_excludes_configuration_payloads(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            executable = root / ".venv/bin/ansible-playbook"
            executable.parent.mkdir(parents=True)
            executable.write_text(
                f"#!{sys.executable}\n"
                "print('NBB {\"task\":\"Read IOS\",\"status\":\"running\"}', flush=True)\n"
                "print('NBB {\"task\":\"Read IOS\",\"status\":\"ok\",\"stdout\":[\"private-config\"]}', flush=True)\n"
                "print('NBB {\"recap\":{\"R1\":{\"ok\":1}}}', flush=True)\n"
            )
            executable.chmod(0o700)
            seen = []
            with patch.object(runner, "ROOT", root), patch.object(runner, "RUNTIME", root / "runtime"):
                result = runner.run("collect", "R1", on_event=seen.append)
        self.assertTrue(result["ok"])
        self.assertEqual([item["status"] for item in seen], ["running", "ok"])
        self.assertTrue(all("stdout" not in item for item in seen))
        self.assertEqual(result["outputs"]["Read IOS"], ["private-config"])

    def test_volatile_header_ignored(self):
        self.assertEqual(changes("Current configuration : 1 bytes\n! Last configuration change at 5\nend",
                                 "Building configuration...\nCurrent configuration : 2 bytes\nend"), [])
        self.assertIn("+ shutdown", changes(BASE, SHUT))

    def test_shutdown_root_cause_and_intentional_shutdown(self):
        interface = interface_states("Ethernet0/1 is administratively down, line protocol is down")
        finding = next(item for item in diagnose("SW1", BASE, SHUT, interface) if item[0] == "admin_down")
        self.assertEqual(finding[:3], ("admin_down", PORT, "high"))
        self.assertEqual(finding[3]["action"], "enable")
        self.assertEqual(diagnose("SW1", SHUT, SHUT, interface), [])

    def test_switch_vlan_policy_and_uplink_guard(self):
        actual = BASE.replace("switchport access vlan 10", "switchport access vlan 20")
        findings = {port: evidence for kind, port, _, evidence in diagnose("SW1", BASE, actual, {})
                    if kind == "vlan_mismatch"}
        self.assertIsNone(findings["Ethernet0/0"]["action"])
        self.assertEqual(findings[PORT]["action"], "vlan")

    def test_hsrp_and_ios_headers(self):
        self.assertEqual(hsrp_states("Gi1/0 10 110 P Active local 192.168.10.3 192.168.10.1"),
                         {"Gi1/0/10": "active"})
        self.assertEqual(interface_states("Ethernet0/1 is up, line protocol is up (connected)"),
                         {PORT: {"link": "up", "protocol": "up"}})
        self.assertEqual(active_vlans("10 Finance active Et0/1\n20 IT suspended"), {10})

    def test_preflight_rejects_protected_or_stale_target(self):
        expected, observed = ports(BASE)[PORT], ports(SHUT)[PORT]
        for device, port, current, approval in [
            ("R1", PORT, observed, observed), ("SW1", "Ethernet0/0", observed, observed),
            ("SW1", PORT, observed, expected), ("SW1", PORT, None, None),
        ]:
            with self.assertRaises((ValueError, TypeError)):
                service.recovery_plan(device, port, "enable", expected, current, approval)

    def test_repeat_recovery_rejected_when_desired_state_already_observed(self):
        expected, observed = ports(BASE)[PORT], ports(SHUT)[PORT]
        plan = service.recovery_plan("SW1", PORT, "enable", expected, observed, observed)
        self.assertEqual(plan["approved_lines"], observed)
        with self.assertRaises(ValueError):
            service.recovery_plan("SW1", PORT, "enable", expected, expected, observed)


class ApiTest(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.runtime = Path(temporary.name)
        self.addCleanup(patch.stopall)
        for module in (main, runner, store):
            patch.object(module, "RUNTIME", self.runtime).start()
        patch.object(endpoints, "addresses", return_value={}).start()
        self.config = SHUT
        self.mutations = 0
        patch.object(runner, "run", side_effect=self.fake_ansible).start()
        lifespan = main.lifespan(main.app)
        await lifespan.__aenter__()
        self.addAsyncCleanup(lifespan.__aexit__, None, None, None)
        self.client = AsyncClient(transport=ASGITransport(app=main.app), base_url="http://nbb.test")
        self.addAsyncCleanup(self.client.aclose)

    def fake_ansible(self, play, device, variables=None, on_event=None):
        if play == "recover":
            self.mutations += 1
            self.config = BASE
        admin = "administratively down" if "shutdown" in ports(self.config)[PORT] else "up"
        protocol = "down" if admin != "up" else "up"
        task = {"task": "fixture", "status": "ok"}
        if on_event:
            on_event(task)
        return {"ok": True, "events": [task], "duration": 0.1,
                "recap": {"changed": int(play == "recover")}, "facts": {},
                "outputs": {"Collect running configuration and interfaces": [
                    self.config, f"{PORT} is {admin}, line protocol is {protocol}"
                ]} if play == "collect" else {}}

    async def login(self):
        token = (self.runtime / "operator.token").read_text().strip()
        self.assertEqual((await self.client.post("/api/session", json={"token": token})).status_code, 200)

    async def wait_for(self, job):
        for _ in range(100):
            details = (await self.client.get(f"/api/jobs/{job}")).json()
            if details["status"] not in ("queued", "running"):
                return details
            await asyncio.sleep(.03)
        self.fail("Job did not finish")

    async def collect(self):
        response = await self.client.post("/api/jobs", json={"kind": "collect", "device": "SW1"})
        self.assertEqual(response.status_code, 202)
        return await self.wait_for(response.json()["jobs"][0])

    async def test_auth_settings_and_allowlists(self):
        self.assertEqual((await self.client.get("/docs")).status_code, 401)
        self.assertEqual((await self.client.get("/api/state")).status_code, 401)
        self.assertEqual((await self.client.get("/api/backups/1")).status_code, 401)
        self.assertEqual((await self.client.post("/api/session", json={"token": "bad"})).status_code, 401)
        await self.login()
        docs = await self.client.get("/docs")
        self.assertEqual(docs.status_code, 200)
        self.assertIn("/docs-assets/swagger-ui-bundle.js", docs.text)
        self.assertEqual(len((await self.client.get("/api/state")).json()["devices"]), 5)
        self.assertEqual((await self.client.post("/api/jobs", json={"kind": "recover", "device": "R1"})).status_code, 422)
        self.assertEqual((await self.client.post("/api/jobs", json={"kind": "collect", "device": "R3"})).status_code, 404)
        self.assertEqual((await self.client.post("/api/settings", json={"poll_seconds": 5})).status_code, 422)

    async def test_dedup_drift_approval_backup_verify_and_export(self):
        await self.login()
        self.assertEqual((await self.collect())["status"], "succeeded")
        self.assertEqual((await self.collect())["status"], "succeeded")
        state = (await self.client.get("/api/state")).json()
        incidents = [i for i in state["incidents"] if i["kind"] == "admin_down"]
        self.assertEqual(len(incidents), 1)
        self.assertEqual(self.mutations, 0)
        self.assertIn("+ shutdown", (await self.client.get("/api/drift/SW1")).json()["diff"])
        backup = state["backups"][0]["id"]
        download = await self.client.get(f"/api/backups/{backup}")
        self.assertEqual(download.content, SHUT.encode())
        incident = incidents[0]
        endpoint = f"/api/incidents/{incident['id']}/actions"
        self.assertEqual((await self.client.post(endpoint, json={"action": "approve", "evidence_hash": "stale"})).status_code, 409)
        self.assertEqual((await self.client.post(endpoint, json={"action": "verify", "note": "fixture"})).status_code, 409)
        approved = await self.client.post(endpoint, json={"action": "approve", "evidence_hash": incident["evidence_hash"]})
        self.assertEqual(approved.status_code, 200)
        result = await self.wait_for(approved.json()["job"])
        self.assertEqual(result["status"], "succeeded", json.dumps(result, indent=2))
        self.assertEqual(self.mutations, 1)
        self.assertTrue(result["result"]["verification"]["ios_port_verified"])
        self.assertEqual((await self.client.post(endpoint, json={"action": "verify", "note": "Mocked ping observation"})).status_code, 200)
        timeline = (await self.client.get("/api/timeline", params={"incident": incident["id"]})).json()
        self.assertTrue({"Detected", "Diagnosed", "Recovery approved", "Verification", "Resolved"}
                        <= {event["event"] for event in timeline})
        self.assertEqual((await self.client.get("/api/analytics")).json()["verified_incidents"], 1)
        self.assertIn("SW1,admin_down", (await self.client.get("/api/reports/incidents.csv")).text)

    async def test_corrupt_backup_is_not_downloadable(self):
        await self.login()
        (await self.collect())
        file = next((self.runtime / "backups").glob("*.cfg"))
        file.write_text("corrupted")
        backup = (await self.client.get("/api/state")).json()["backups"][0]["id"]
        self.assertEqual((await self.client.get(f"/api/backups/{backup}")).status_code, 409)

    async def test_independent_analytics_evidence(self):
        await self.login()
        await self.collect()
        state = (await self.client.get("/api/state")).json()
        incident = next(i for i in state["incidents"] if i["kind"] == "admin_down")
        path = f"/api/incidents/{incident['id']}/actions"
        payload = {"action": "record_onset", "observed_at": incident["opened"], "note": "Fixture onset"}
        self.assertEqual((await self.client.post(path, json=payload)).status_code, 200)
        payload = {"action": "verify_manual", "note": "Fixture endpoint check"}
        self.assertEqual((await self.client.post(path, json=payload)).status_code, 200)
        metrics = (await self.client.get("/api/analytics")).json()
        self.assertEqual(metrics["detection_delay"]["samples"], 1)
        self.assertEqual(metrics["manual_comparison"][0]["method"], "manual")
