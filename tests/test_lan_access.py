import unittest
from ipaddress import IPv4Interface, IPv4Network

from httpx import ASGITransport, AsyncClient
from starlette.responses import PlainTextResponse

from backend.serve import LanAccess


class LanAccessTest(unittest.IsolatedAsyncioTestCase):
    async def test_route_and_source_guards_ignore_forwarding_headers(self):
        async def app(scope, receive, send):
            await PlainTextResponse("allowed")(scope, receive, send)

        guard = LanAccess(app, [IPv4Interface("192.0.2.42/24")], [], 8000)

        async def request(peer, destination, path):
            transport = ASGITransport(app=guard, client=(peer, 12345))
            async with AsyncClient(transport=transport, base_url=f"http://{destination}") as client:
                return (await client.get(path, headers={"X-Forwarded-For": "127.0.0.1"})).status_code

        self.assertEqual(await request("192.0.2.10", "192.0.2.42:5173", "/"), 200)
        self.assertEqual(await request("192.0.2.10", "192.0.2.42:8000", "/docs"), 200)
        self.assertEqual(await request("192.0.2.10", "192.0.2.42:8000", "/"), 404)
        self.assertEqual(await request("192.0.2.10", "192.168.99.100:5173", "/"), 403)
        self.assertEqual(await request("203.0.113.10", "192.0.2.42:5173", "/"), 403)
        self.assertEqual(await request("127.0.0.1", "127.0.0.1:5173", "/"), 200)
        self.assertEqual(await request("127.0.0.1", "192.0.2.42:5173", "/"), 403)

    def test_optional_cidr_only_narrows_the_connected_network(self):
        guard = LanAccess(None, [IPv4Interface("192.0.2.42/24")], [IPv4Network("192.0.2.10/32")], 8000)
        self.assertTrue(guard.permits(("192.0.2.10", 10), ("192.0.2.42", 8000)))
        self.assertFalse(guard.permits(("192.0.2.11", 10), ("192.0.2.42", 8000)))
