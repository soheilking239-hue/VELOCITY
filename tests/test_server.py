import http.cookiejar
import json
import sys
import tempfile
import threading
import unittest
from datetime import date, timedelta
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server


class APIClient:
    def __init__(self, base_url):
        self.base_url = base_url
        self.opener = build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))

    def request(self, method, path, body=None):
        payload = None if body is None else json.dumps(body).encode()
        request = Request(
            self.base_url + path,
            data=payload,
            headers={"Content-Type": "application/json"},
            method=method,
        )
        try:
            response = self.opener.open(request)
        except HTTPError as error:
            response = error
        with response:
            raw = response.read()
            return response.status, json.loads(raw) if raw else {}

    def register(self, email="driver@example.test"):
        return self.request("POST", "/api/auth/register", {
            "name": "Demo Driver",
            "email": email,
            "password": "secure-demo-password-1",
        })

    def login_admin(self):
        return self.request("POST", "/api/auth/login", {
            "email": "admin@example.test",
            "password": "secure-admin-password-1",
        })


class VelocityAPITests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.original_db_path = server.DB_PATH
        server.DB_PATH = Path(self.temp.name) / "test.sqlite3"
        server.LOGIN_ATTEMPTS.clear()
        server.init_db()
        with server.connect() as db:
            db.execute(
                "INSERT INTO users (name,email,passwordHash,role,createdAt) VALUES (?,?,?,?,?)",
                ("Administrator", "admin@example.test", server.hash_password("secure-admin-password-1"), "admin", server.now_iso()),
            )
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.VelocityHandler)
        self.thread = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.thread.start()
        self.client = APIClient(f"http://127.0.0.1:{self.httpd.server_port}")

    def tearDown(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.thread.join(timeout=2)
        server.DB_PATH = self.original_db_path
        self.temp.cleanup()

    def test_registration_login_profile_password_change_and_logout(self):
        status, result = self.client.register()
        self.assertEqual(status, 201)
        self.assertEqual(result["user"]["email"], "driver@example.test")

        status, _ = self.client.request("PATCH", "/api/account", {
            "name": "Demo Driver",
            "email": "driver@example.test",
            "newPassword": "updated-demo-password-2",
            "currentPassword": "incorrect-password",
        })
        self.assertEqual(status, 401)

        status, result = self.client.request("PATCH", "/api/account", {
            "name": "Updated Driver",
            "email": "updated@example.test",
            "newPassword": "updated-demo-password-2",
            "currentPassword": "secure-demo-password-1",
        })
        self.assertEqual(status, 200)
        self.assertEqual(result["user"]["name"], "Updated Driver")

        self.assertEqual(self.client.request("POST", "/api/auth/logout", {})[0], 200)
        self.assertEqual(self.client.request("POST", "/api/auth/login", {
            "email": "updated@example.test",
            "password": "updated-demo-password-2",
        })[0], 200)

    def test_inquiry_is_persisted_and_admin_only_routes_are_protected(self):
        self.assertEqual(self.client.request("GET", "/api/admin/inquiries")[0], 401)
        self.assertEqual(self.client.register()[0], 201)
        status, _ = self.client.request("GET", "/api/admin/inquiries")
        self.assertEqual(status, 403)

        preferred_date = (date.today() + timedelta(days=3)).isoformat()
        status, result = self.client.request("POST", "/api/inquiries", {
            "type": "viewing",
            "name": "Demo Driver",
            "email": "driver@example.test",
            "phone": "",
            "country": "",
            "preferredContact": "email",
            "preferredDate": preferred_date,
            "message": "Please arrange a demo viewing.",
        })
        self.assertEqual(status, 201)
        self.assertTrue(result["inquiryId"])
        self.assertEqual(self.client.request("GET", "/api/account")[1]["inquiries"][0]["preferredDate"], preferred_date)

        admin = APIClient(self.client.base_url)
        self.assertEqual(admin.login_admin()[0], 200)
        status, result = admin.request("GET", "/api/admin/inquiries")
        self.assertEqual(status, 200)
        inquiry_id = str(result["inquiries"][0]["id"])
        self.assertEqual(admin.request("PATCH", f"/api/admin/inquiries/{inquiry_id}", {
            "status": "contacted",
            "internalNote": "Follow up next week.",
        })[0], 200)

    def test_admin_can_create_update_and_delete_vehicle_and_article(self):
        admin = APIClient(self.client.base_url)
        self.assertEqual(admin.login_admin()[0], 200)
        vehicle = {
            "id": "test-demo-car",
            "brand": "Example",
            "model": "Touring",
            "year": 2024,
            "price": 100000,
            "mileage": 100,
            "engine": "Electric",
            "horsepower": 400,
            "acceleration": 4,
            "topSpeed": 180,
            "transmission": "Single speed",
            "fuel": "Electric",
            "drivetrain": "All-wheel drive",
            "bodyStyle": "Coupe",
            "dimensions": "4,500 × 1,900 × 1,300 mm",
            "condition": "Excellent",
            "location": "Demo",
            "description": "A fictional test vehicle.",
            "features": ["Demo feature"],
            "images": ["assets/studio-coupe.jpg"],
            "featured": False,
            "published": True,
        }
        status, _ = admin.request("POST", "/api/admin/vehicles", vehicle)
        self.assertEqual(status, 201)
        status, updated = admin.request("PUT", f"/api/admin/vehicles/{vehicle['id']}", {"price": 125000})
        self.assertEqual(status, 200)
        self.assertEqual(updated["vehicle"]["price"], 125000)
        self.assertEqual(updated["vehicle"]["model"], "Touring")
        self.assertEqual(admin.request("DELETE", f"/api/admin/vehicles/{vehicle['id']}")[0], 200)

        article = {
            "id": "test-editorial-story",
            "category": "Design",
            "title": "A Study in Motion",
            "excerpt": "A fictional editorial note.",
            "body": "Demonstration article content.",
            "author": "VELOCITY Studio",
            "readingMinutes": 4,
            "published": date.today().isoformat(),
            "image": "assets/studio-coupe.jpg",
            "publishedState": True,
        }
        status, _ = admin.request("POST", "/api/admin/articles", article)
        self.assertEqual(status, 201)
        self.assertEqual(admin.request("PUT", f"/api/admin/articles/{article['id']}", {
            "title": "A New Study in Motion",
        })[0], 200)
        self.assertEqual(admin.request("DELETE", f"/api/admin/articles/{article['id']}")[0], 200)

    def test_viewing_date_rejects_past_date(self):
        self.assertEqual(self.client.request("POST", "/api/inquiries", {
            "type": "viewing",
            "name": "Demo Driver",
            "email": "driver@example.test",
            "preferredContact": "email",
            "preferredDate": (date.today() - timedelta(days=1)).isoformat(),
            "message": "Please arrange a demo viewing.",
        })[0], 400)


if __name__ == "__main__":
    unittest.main()
