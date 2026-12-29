#!/usr/bin/env python3
"""Local VELOCITY demo marketplace with SQLite-backed APIs."""

from __future__ import annotations

import getpass
import hashlib
import json
import os
import re
import secrets
import sqlite3
import sys
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Generator
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent
DB_PATH = Path(os.environ.get("VELOCITY_DB_PATH", ROOT / "data" / "velocity.sqlite3"))
SESSION_SECONDS = 60 * 60 * 24 * 7
PBKDF2_ROUNDS = 310_000
MAX_BODY = 64 * 1024
LOGIN_ATTEMPTS: dict[str, list[float]] = {}
SAMPLE_IMAGE = "assets/studio-coupe.jpg"

VEHICLES = [
    {
        "id": "porsche-911-gt3-2024", "brand": "Porsche", "model": "911 GT3 Touring",
        "year": 2024, "price": 242000, "mileage": 1840, "engine": "4.0L flat-six",
        "horsepower": 502, "acceleration": 3.2, "topSpeed": 193,
        "transmission": "7-speed PDK", "fuel": "Petrol", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Coupe", "dimensions": "4,573 × 1,852 × 1,279 mm",
        "condition": "Excellent", "location": "Monaco",
        "description": "A focused naturally aspirated sports car with touring restraint and a beautifully tactile cabin.",
        "features": ["Naturally aspirated flat-six", "Touring package", "Carbon-ceramic brakes", "Sport Chrono"],
        "images": ["assets/velocity-hero.jpg", "assets/track-study.jpg"], "featured": 1,
    },
    {
        "id": "ferrari-296-gtb-2023", "brand": "Ferrari", "model": "296 GTB",
        "year": 2023, "price": 318500, "mileage": 3200, "engine": "3.0L twin-turbo V6 hybrid",
        "horsepower": 819, "acceleration": 2.9, "topSpeed": 205,
        "transmission": "8-speed dual-clutch", "fuel": "Hybrid", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Coupe", "dimensions": "4,565 × 1,958 × 1,187 mm",
        "condition": "Excellent", "location": "London",
        "description": "Compact proportions meet a new generation of hybrid performance in this dramatic berlinetta.",
        "features": ["Plug-in hybrid system", "eManettino modes", "Adaptive suspension", "Premium leather"],
        "images": ["assets/sculpted-form.jpg", "assets/studio-coupe.jpg"], "featured": 1,
    },
    {
        "id": "lamborghini-huracan-sto-2022", "brand": "Lamborghini", "model": "Huracán STO",
        "year": 2022, "price": 369000, "mileage": 4600, "engine": "5.2L naturally aspirated V10",
        "horsepower": 631, "acceleration": 3.0, "topSpeed": 193,
        "transmission": "7-speed dual-clutch", "fuel": "Petrol", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Coupe", "dimensions": "4,549 × 1,945 × 1,220 mm",
        "condition": "Excellent", "location": "Milan",
        "description": "A road-legal track study with carbon-fibre bodywork and vivid, uncompromising character.",
        "features": ["Carbon-fibre body", "Rear-wheel steering", "Track telemetry", "Carbon-ceramic brakes"],
        "images": ["assets/track-study.jpg", "assets/sculpted-form.jpg"], "featured": 1,
    },
    {
        "id": "mclaren-720s-spider-2021", "brand": "McLaren", "model": "720S Spider",
        "year": 2021, "price": 259000, "mileage": 7800, "engine": "4.0L twin-turbo V8",
        "horsepower": 710, "acceleration": 2.9, "topSpeed": 212,
        "transmission": "7-speed dual-clutch", "fuel": "Petrol", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Convertible", "dimensions": "4,543 × 1,930 × 1,196 mm",
        "condition": "Very good", "location": "Los Angeles",
        "description": "Open-air supercar theatre with a carbon-fibre structure and remarkably fluid aerodynamics.",
        "features": ["Retractable hardtop", "Carbon-fibre tub", "Variable drift control", "Bowers & Wilkins audio"],
        "images": ["assets/electric-blue.jpg", "assets/velocity-hero.jpg"], "featured": 1,
    },
    {
        "id": "bentley-continental-gt-2022", "brand": "Bentley", "model": "Continental GT Speed",
        "year": 2022, "price": 248000, "mileage": 6100, "engine": "6.0L twin-turbo W12",
        "horsepower": 650, "acceleration": 3.5, "topSpeed": 208,
        "transmission": "8-speed dual-clutch", "fuel": "Petrol", "drivetrain": "All-wheel drive",
        "bodyStyle": "Grand tourer", "dimensions": "4,850 × 1,966 × 1,405 mm",
        "condition": "Excellent", "location": "Geneva",
        "description": "Hand-finished grand touring luxury with long-distance pace and an exceptionally quiet cabin.",
        "features": ["Rotating display", "Naim audio", "Touring specification", "Mulliner details"],
        "images": ["assets/studio-coupe.jpg", "assets/sculpted-form.jpg"], "featured": 0,
    },
    {
        "id": "rolls-royce-ghost-2021", "brand": "Rolls-Royce", "model": "Ghost",
        "year": 2021, "price": 289000, "mileage": 9200, "engine": "6.75L twin-turbo V12",
        "horsepower": 563, "acceleration": 4.6, "topSpeed": 155,
        "transmission": "8-speed automatic", "fuel": "Petrol", "drivetrain": "All-wheel drive",
        "bodyStyle": "Sedan", "dimensions": "5,546 × 1,978 × 1,571 mm",
        "condition": "Very good", "location": "Paris",
        "description": "An understated expression of modern luxury, engineered around effortless progress.",
        "features": ["Bespoke interior", "Starlight headliner", "Planar suspension", "Rear theatre"],
        "images": ["assets/sculpted-form.jpg", "assets/velocity-hero.jpg"], "featured": 0,
    },
    {
        "id": "aston-martin-db12-2024", "brand": "Aston Martin", "model": "DB12",
        "year": 2024, "price": 246000, "mileage": 950, "engine": "4.0L twin-turbo V8",
        "horsepower": 671, "acceleration": 3.5, "topSpeed": 202,
        "transmission": "8-speed automatic", "fuel": "Petrol", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Grand tourer", "dimensions": "4,725 × 1,980 × 1,295 mm",
        "condition": "Excellent", "location": "London",
        "description": "A contemporary grand tourer blending sculpted form, an intuitive cabin and spirited response.",
        "features": ["Adaptive dampers", "Bowers & Wilkins audio", "Sport Plus seats", "360-degree camera"],
        "images": ["assets/velocity-hero.jpg", "assets/electric-blue.jpg"], "featured": 0,
    },
    {
        "id": "mercedes-amg-gt-2023", "brand": "Mercedes-Benz", "model": "AMG GT 63 S E Performance",
        "year": 2023, "price": 189000, "mileage": 5200, "engine": "4.0L twin-turbo V8 hybrid",
        "horsepower": 831, "acceleration": 2.8, "topSpeed": 199,
        "transmission": "9-speed automatic", "fuel": "Hybrid", "drivetrain": "All-wheel drive",
        "bodyStyle": "Coupe", "dimensions": "4,728 × 1,984 × 1,354 mm",
        "condition": "Excellent", "location": "Berlin",
        "description": "A grand touring coupe with electrified response, broad capability and a purposeful stance.",
        "features": ["Active ride control", "Hybrid boost", "Burmester audio", "Head-up display"],
        "images": ["assets/electric-blue.jpg", "assets/track-study.jpg"], "featured": 0,
    },
    {
        "id": "bmw-m4-csl-2023", "brand": "BMW", "model": "M4 CSL",
        "year": 2023, "price": 143000, "mileage": 3900, "engine": "3.0L twin-turbo inline-six",
        "horsepower": 543, "acceleration": 3.6, "topSpeed": 191,
        "transmission": "8-speed automatic", "fuel": "Petrol", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Coupe", "dimensions": "4,794 × 1,887 × 1,393 mm",
        "condition": "Excellent", "location": "Munich",
        "description": "A limited, lightweight interpretation of the M4 with a strong track-day focus.",
        "features": ["Carbon bucket seats", "Laser lights", "Carbon-fibre roof", "M carbon ceramics"],
        "images": ["assets/track-study.jpg", "assets/studio-coupe.jpg"], "featured": 0,
    },
    {
        "id": "audi-rs6-performance-2024", "brand": "Audi", "model": "RS 6 Avant Performance",
        "year": 2024, "price": 138000, "mileage": 2600, "engine": "4.0L twin-turbo V8",
        "horsepower": 621, "acceleration": 3.3, "topSpeed": 174,
        "transmission": "8-speed automatic", "fuel": "Petrol", "drivetrain": "All-wheel drive",
        "bodyStyle": "Wagon", "dimensions": "4,995 × 1,951 × 1,487 mm",
        "condition": "Excellent", "location": "Zurich",
        "description": "Everyday versatility and generous cargo space, paired with a powerful performance character.",
        "features": ["Adaptive air suspension", "Bang & Olufsen audio", "Panoramic roof", "Driver assistance"],
        "images": ["assets/electric-blue.jpg", "assets/velocity-hero.jpg"], "featured": 0,
    },
    {
        "id": "porsche-taycan-turbo-2023", "brand": "Porsche", "model": "Taycan Turbo S",
        "year": 2023, "price": 176000, "mileage": 4400, "engine": "Dual-motor electric",
        "horsepower": 750, "acceleration": 2.6, "topSpeed": 161,
        "transmission": "2-speed automatic", "fuel": "Electric", "drivetrain": "All-wheel drive",
        "bodyStyle": "Sedan", "dimensions": "4,963 × 1,966 × 1,379 mm",
        "condition": "Excellent", "location": "Amsterdam",
        "description": "A low-slung electric grand tourer with immediate acceleration and carefully considered refinement.",
        "features": ["Performance battery plus", "Rear-axle steering", "Adaptive cruise", "Panoramic roof"],
        "images": ["assets/sculpted-form.jpg", "assets/electric-blue.jpg"], "featured": 0,
    },
    {
        "id": "ferrari-roma-spider-2024", "brand": "Ferrari", "model": "Roma Spider",
        "year": 2024, "price": 279000, "mileage": 1100, "engine": "3.9L twin-turbo V8",
        "horsepower": 612, "acceleration": 3.4, "topSpeed": 199,
        "transmission": "8-speed dual-clutch", "fuel": "Petrol", "drivetrain": "Rear-wheel drive",
        "bodyStyle": "Convertible", "dimensions": "4,656 × 1,974 × 1,306 mm",
        "condition": "Excellent", "location": "Monaco",
        "description": "A front-engined open-top design with restrained lines and a distinctly modern character.",
        "features": ["Soft-top roof", "Passenger display", "Magneride suspension", "JBL audio"],
        "images": ["assets/track-study.jpg", "assets/sculpted-form.jpg"], "featured": 0,
    },
]

ARTICLES = [
    {
        "id": "design-in-motion", "category": "Design", "title": "Design in motion: when a silhouette tells the story",
        "excerpt": "The details that give a performance car presence before it moves.",
        "author": "Maya Laurent", "readingMinutes": 6, "published": "2026-11-18",
        "image": "assets/sculpted-form.jpg",
        "body": "Good automotive design is a conversation between proportion and purpose. A roofline, the tension in a shoulder, and the way light leaves a surface all contribute to a car's character. This editorial explores those visual decisions as design language, not as a promise of performance.",
    },
    {
        "id": "electric-grand-tourers", "category": "Technology", "title": "The new shape of the electric grand tourer",
        "excerpt": "How electric platforms are changing the rhythm of long-distance driving.",
        "author": "Elliot Chen", "readingMinutes": 8, "published": "2026-10-29",
        "image": "assets/electric-blue.jpg",
        "body": "Quiet propulsion creates room for a different kind of grand touring. Battery packaging, charging networks and thoughtful thermal management now matter as much as peak output. We look at the questions buyers should ask before choosing an electric touring car.",
    },
    {
        "id": "buying-a-modern-classic", "category": "Buying Guides", "title": "A considered guide to buying a modern classic",
        "excerpt": "History, condition and provenance belong in the same conversation.",
        "author": "Sofia Bennett", "readingMinutes": 7, "published": "2026-10-08",
        "image": "assets/velocity-hero.jpg",
        "body": "A rewarding ownership story begins with careful research. Review service history, inspect the car in person, verify documentation and budget for specialist maintenance. A strong example is not always the newest or the lowest-mileage one.",
    },
    {
        "id": "the-art-of-the-drive", "category": "Lifestyle", "title": "The art of the drive: choosing a road worth remembering",
        "excerpt": "A route, a machine and enough time to let the landscape unfold.",
        "author": "Noah Williams", "readingMinutes": 5, "published": "2026-09-21",
        "image": "assets/track-study.jpg",
        "body": "The best drives are not measured only in distance. They make space for the changing light, the road surface and a stop that was not on the original plan. Preparation and respect for local road conditions make the journey better for everyone.",
    },
]


@contextmanager
def connect() -> Generator[sqlite3.Connection, None, None]:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA journal_mode = WAL")
    try:
        yield connection
        connection.commit()
    except BaseException:
        connection.rollback()
        raise
    finally:
        connection.close()


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def init_db() -> None:
    with connect() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS vehicles (
              id TEXT PRIMARY KEY, brand TEXT NOT NULL, model TEXT NOT NULL,
              year INTEGER NOT NULL, price INTEGER NOT NULL, mileage INTEGER NOT NULL,
              engine TEXT NOT NULL, horsepower INTEGER NOT NULL, acceleration REAL NOT NULL,
              topSpeed INTEGER NOT NULL, transmission TEXT NOT NULL, fuel TEXT NOT NULL,
              drivetrain TEXT NOT NULL, bodyStyle TEXT NOT NULL, dimensions TEXT NOT NULL,
              condition TEXT NOT NULL, location TEXT NOT NULL, description TEXT NOT NULL,
              features TEXT NOT NULL, images TEXT NOT NULL, featured INTEGER NOT NULL DEFAULT 0,
              published INTEGER NOT NULL DEFAULT 1, demo INTEGER NOT NULL DEFAULT 1,
              createdAt TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS users (
              id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
              email TEXT NOT NULL UNIQUE COLLATE NOCASE, passwordHash TEXT NOT NULL,
              role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
              createdAt TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
              tokenHash TEXT PRIMARY KEY, userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
              expiresAt INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS favorites (
              userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
              vehicleId TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
              createdAt TEXT NOT NULL, PRIMARY KEY(userId, vehicleId)
            );
            CREATE TABLE IF NOT EXISTS inquiries (
              id INTEGER PRIMARY KEY AUTOINCREMENT, userId INTEGER REFERENCES users(id) ON DELETE SET NULL,
              vehicleId TEXT REFERENCES vehicles(id) ON DELETE SET NULL, type TEXT NOT NULL,
              name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
              country TEXT NOT NULL DEFAULT '', preferredContact TEXT NOT NULL DEFAULT 'email',
              preferredDate TEXT NOT NULL DEFAULT '', message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new',
              internalNote TEXT NOT NULL DEFAULT '', createdAt TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS articles (
              id TEXT PRIMARY KEY, category TEXT NOT NULL, title TEXT NOT NULL,
              excerpt TEXT NOT NULL, body TEXT NOT NULL, author TEXT NOT NULL,
              readingMinutes INTEGER NOT NULL, published TEXT NOT NULL, image TEXT NOT NULL,
              publishedState INTEGER NOT NULL DEFAULT 1
            );
            """
        )
        inquiry_columns = {row["name"] for row in db.execute("PRAGMA table_info(inquiries)")}
        if "preferredDate" not in inquiry_columns:
            db.execute("ALTER TABLE inquiries ADD COLUMN preferredDate TEXT NOT NULL DEFAULT ''")
        count = db.execute("SELECT COUNT(*) FROM vehicles").fetchone()[0]
        if count == 0:
            for vehicle in VEHICLES:
                row = dict(vehicle)
                row["features"] = json.dumps(row["features"])
                row["images"] = json.dumps(row["images"])
                row["createdAt"] = now_iso()
                columns = ", ".join(row)
                placeholders = ", ".join("?" for _ in row)
                db.execute(
                    f"INSERT INTO vehicles ({columns}) VALUES ({placeholders})",
                    tuple(row.values()),
                )
        article_count = db.execute("SELECT COUNT(*) FROM articles").fetchone()[0]
        if article_count == 0:
            db.executemany(
                """INSERT INTO articles
                (id,category,title,excerpt,body,author,readingMinutes,published,image,publishedState)
                VALUES (:id,:category,:title,:excerpt,:body,:author,:readingMinutes,:published,:image,1)""",
                ARTICLES,
            )


def vehicle_dict(row: sqlite3.Row) -> dict:
    result = dict(row)
    result["features"] = json.loads(result["features"])
    result["images"] = json.loads(result["images"])
    result["featured"] = bool(result["featured"])
    result["published"] = bool(result["published"])
    result["demo"] = bool(result["demo"])
    return result


def public_vehicle(row: sqlite3.Row) -> dict:
    result = vehicle_dict(row)
    result.pop("createdAt", None)
    return result


def hash_password(password: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, PBKDF2_ROUNDS)
    return f"pbkdf2_sha256${PBKDF2_ROUNDS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, rounds, salt_hex, digest_hex = stored.split("$", 3)
        if scheme != "pbkdf2_sha256":
            return False
        actual = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt_hex), int(rounds))
        return secrets.compare_digest(actual.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


def create_admin(email: str) -> None:
    password = getpass.getpass("Choose a strong admin password (12+ characters): ")
    if len(password) < 12:
        raise SystemExit("Admin password must be at least 12 characters.")
    name = input("Admin display name: ").strip() or "VELOCITY Administrator"
    with connect() as db:
        db.execute(
            "INSERT INTO users (name,email,passwordHash,role,createdAt) VALUES (?,?,?,'admin',?)",
            (name, email.strip().lower(), hash_password(password), now_iso()),
        )
    print("Administrator created. Sign in using the address and password you entered.")


class APIError(Exception):
    def __init__(self, status: int, message: str):
        self.status = status
        self.message = message


class VelocityHandler(BaseHTTPRequestHandler):
    server_version = "VelocityDemo/1.0"

    def log_message(self, fmt: str, *args) -> None:
        print(f"[{self.log_date_time_string()}] {self.address_string()} {fmt % args}")

    def send_json(self, status: int, value: object, headers: dict | None = None) -> None:
        payload = json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'")
        if headers:
            for name, value in headers.items():
                self.send_header(name, value)
        self.end_headers()
        self.wfile.write(payload)

    def send_error_json(self, status: int, message: str) -> None:
        self.send_json(status, {"error": message})

    def body_json(self) -> dict:
        raw_length = self.headers.get("Content-Length", "0")
        try:
            length = int(raw_length)
        except ValueError as exc:
            raise APIError(HTTPStatus.BAD_REQUEST, "Invalid request body.") from exc
        if length < 0 or length > MAX_BODY:
            raise APIError(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "Request body is too large.")
        if length == 0:
            return {}
        if "application/json" not in self.headers.get("Content-Type", ""):
            raise APIError(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "Expected JSON request data.")
        try:
            value = json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            raise APIError(HTTPStatus.BAD_REQUEST, "Request JSON is invalid.") from exc
        if not isinstance(value, dict):
            raise APIError(HTTPStatus.BAD_REQUEST, "Request data must be an object.")
        return value

    def check_origin(self) -> None:
        origin = self.headers.get("Origin")
        if not origin:
            return
        expected = f"http://{self.headers.get('Host', '')}"
        if origin.rstrip("/") != expected:
            raise APIError(HTTPStatus.FORBIDDEN, "Cross-origin requests are not allowed.")

    def token_from_cookie(self) -> str | None:
        cookie = SimpleCookie()
        try:
            cookie.load(self.headers.get("Cookie", ""))
        except Exception:
            return None
        morsel = cookie.get("velocity_session")
        return morsel.value if morsel else None

    def current_user(self) -> sqlite3.Row | None:
        token = self.token_from_cookie()
        if not token:
            return None
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        with connect() as db:
            db.execute("DELETE FROM sessions WHERE expiresAt < ?", (int(time.time()),))
            return db.execute(
                """SELECT users.id,users.name,users.email,users.role
                FROM sessions JOIN users ON users.id=sessions.userId
                WHERE sessions.tokenHash=? AND sessions.expiresAt>=?""",
                (token_hash, int(time.time())),
            ).fetchone()

    def require_user(self, admin: bool = False) -> sqlite3.Row:
        user = self.current_user()
        if not user:
            raise APIError(HTTPStatus.UNAUTHORIZED, "Please sign in to continue.")
        if admin and user["role"] != "admin":
            raise APIError(HTTPStatus.FORBIDDEN, "Administrator access is required.")
        return user

    def set_session(self, user_id: int) -> str:
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        with connect() as db:
            db.execute(
                "INSERT INTO sessions (tokenHash,userId,expiresAt) VALUES (?,?,?)",
                (token_hash, user_id, int(time.time()) + SESSION_SECONDS),
            )
        return token

    def dispatch_request(self, method: str) -> None:
        try:
            self.check_origin()
            path = unquote(urlsplit(self.path).path)
            if path.startswith("/api/"):
                self.handle_api(method, path)
                return
            if method not in ("GET", "HEAD"):
                raise APIError(HTTPStatus.METHOD_NOT_ALLOWED, "Method not allowed.")
            self.serve_static(path, head=method == "HEAD")
        except APIError as exc:
            self.send_error_json(exc.status, exc.message)
        except sqlite3.Error:
            self.send_error_json(HTTPStatus.INTERNAL_SERVER_ERROR, "The database request could not be completed.")
        except (BrokenPipeError, ConnectionResetError):
            return

    def do_GET(self) -> None:
        self.dispatch_request("GET")

    def do_HEAD(self) -> None:
        self.dispatch_request("HEAD")

    def do_POST(self) -> None:
        self.dispatch_request("POST")

    def do_PUT(self) -> None:
        self.dispatch_request("PUT")

    def do_PATCH(self) -> None:
        self.dispatch_request("PATCH")

    def do_DELETE(self) -> None:
        self.dispatch_request("DELETE")

    def handle_api(self, method: str, path: str) -> None:
        parts = [part for part in path.split("/") if part]
        query = urlsplit(self.path).query
        if method == "GET" and path == "/api/vehicles":
            self.list_vehicles(query)
        elif method == "GET" and len(parts) == 3 and parts[:2] == ["api", "vehicles"]:
            self.get_vehicle(parts[2])
        elif method == "GET" and path == "/api/brands":
            self.list_brands()
        elif method == "GET" and path == "/api/journal":
            self.list_articles()
        elif method == "GET" and len(parts) == 3 and parts[:2] == ["api", "journal"]:
            self.get_article(parts[2])
        elif path == "/api/auth/register" and method == "POST":
            self.register()
        elif path == "/api/auth/login" and method == "POST":
            self.login()
        elif path == "/api/auth/logout" and method == "POST":
            self.logout()
        elif path == "/api/auth/me" and method == "GET":
            self.me()
        elif path == "/api/account" and method == "GET":
            self.account_data()
        elif path == "/api/account" and method == "PATCH":
            self.update_account()
        elif path == "/api/favorites" and method == "GET":
            self.list_favorites()
        elif path == "/api/favorites" and method == "PUT":
            self.update_favorite()
        elif path == "/api/inquiries" and method == "POST":
            self.create_inquiry()
        elif path == "/api/admin/overview" and method == "GET":
            self.admin_overview()
        elif path == "/api/admin/vehicles" and method == "GET":
            self.admin_vehicles()
        elif path == "/api/admin/vehicles" and method == "POST":
            self.admin_create_vehicle()
        elif len(parts) == 4 and parts[:3] == ["api", "admin", "vehicles"] and method == "PUT":
            self.admin_update_vehicle(parts[3])
        elif len(parts) == 4 and parts[:3] == ["api", "admin", "vehicles"] and method == "DELETE":
            self.admin_delete_vehicle(parts[3])
        elif path == "/api/admin/inquiries" and method == "GET":
            self.admin_inquiries()
        elif len(parts) == 4 and parts[:3] == ["api", "admin", "inquiries"] and method == "PATCH":
            self.admin_update_inquiry(parts[3])
        elif path == "/api/admin/articles" and method == "POST":
            self.admin_create_article()
        elif path == "/api/admin/articles" and method == "GET":
            self.admin_list_articles()
        elif len(parts) == 4 and parts[:3] == ["api", "admin", "articles"] and method == "PUT":
            self.admin_update_article(parts[3])
        elif len(parts) == 4 and parts[:3] == ["api", "admin", "articles"] and method == "DELETE":
            self.admin_delete_article(parts[3])
        else:
            raise APIError(HTTPStatus.NOT_FOUND, "API route not found.")

    def list_vehicles(self, raw_query: str) -> None:
        params = dict(part.split("=", 1) for part in raw_query.split("&") if "=" in part)
        with connect() as db:
            rows = db.execute("SELECT * FROM vehicles WHERE published=1 ORDER BY featured DESC, year DESC").fetchall()
        vehicles = [public_vehicle(row) for row in rows]
        if params.get("featured") == "1":
            vehicles = [vehicle for vehicle in vehicles if vehicle["featured"]]
        self.send_json(HTTPStatus.OK, {"vehicles": vehicles, "demo": True})

    def get_vehicle(self, vehicle_id: str) -> None:
        with connect() as db:
            row = db.execute("SELECT * FROM vehicles WHERE id=? AND published=1", (vehicle_id,)).fetchone()
        if not row:
            raise APIError(HTTPStatus.NOT_FOUND, "Vehicle listing was not found.")
        self.send_json(HTTPStatus.OK, {"vehicle": public_vehicle(row)})

    def list_brands(self) -> None:
        with connect() as db:
            rows = db.execute(
                "SELECT brand,COUNT(*) AS count FROM vehicles WHERE published=1 GROUP BY brand ORDER BY brand"
            ).fetchall()
        self.send_json(HTTPStatus.OK, {"brands": [dict(row) for row in rows], "affiliation": False})

    def list_articles(self) -> None:
        with connect() as db:
            rows = db.execute(
                "SELECT * FROM articles WHERE publishedState=1 ORDER BY published DESC"
            ).fetchall()
        self.send_json(HTTPStatus.OK, {"articles": [dict(row) for row in rows]})

    def get_article(self, article_id: str) -> None:
        with connect() as db:
            row = db.execute(
                "SELECT * FROM articles WHERE id=? AND publishedState=1", (article_id,)
            ).fetchone()
        if not row:
            raise APIError(HTTPStatus.NOT_FOUND, "Journal article was not found.")
        self.send_json(HTTPStatus.OK, {"article": dict(row)})

    def register(self) -> None:
        body = self.body_json()
        name = str(body.get("name", "")).strip()
        email = str(body.get("email", "")).strip().lower()
        password = str(body.get("password", ""))
        if len(name) < 2 or len(name) > 80:
            raise APIError(HTTPStatus.BAD_REQUEST, "Name must be between 2 and 80 characters.")
        if not re.fullmatch(r"[^@\s]{1,64}@[^@\s.]+(?:\.[^@\s.]+)+", email):
            raise APIError(HTTPStatus.BAD_REQUEST, "Enter a valid email address.")
        if len(password) < 12 or len(password) > 200:
            raise APIError(HTTPStatus.BAD_REQUEST, "Password must be at least 12 characters.")
        with connect() as db:
            try:
                cursor = db.execute(
                    "INSERT INTO users (name,email,passwordHash,role,createdAt) VALUES (?,?,?,'user',?)",
                    (name, email, hash_password(password), now_iso()),
                )
            except sqlite3.IntegrityError as exc:
                raise APIError(HTTPStatus.CONFLICT, "An account with that email already exists.") from exc
            user_id = cursor.lastrowid
        token = self.set_session(user_id)
        self.send_json(
            HTTPStatus.CREATED,
            {"user": {"id": user_id, "name": name, "email": email, "role": "user"}},
            {"Set-Cookie": f"velocity_session={token}; HttpOnly; SameSite=Lax; Path=/; Max-Age={SESSION_SECONDS}"},
        )

    def login(self) -> None:
        ip = self.client_address[0]
        now = time.time()
        attempts = [stamp for stamp in LOGIN_ATTEMPTS.get(ip, []) if now - stamp < 300]
        if len(attempts) >= 12:
            LOGIN_ATTEMPTS[ip] = attempts
            raise APIError(HTTPStatus.TOO_MANY_REQUESTS, "Too many sign-in attempts. Try again in a few minutes.")
        body = self.body_json()
        email = str(body.get("email", "")).strip().lower()
        password = str(body.get("password", ""))
        with connect() as db:
            user = db.execute("SELECT * FROM users WHERE email=? COLLATE NOCASE", (email,)).fetchone()
        if not user or not verify_password(password, user["passwordHash"]):
            attempts.append(now)
            LOGIN_ATTEMPTS[ip] = attempts
            raise APIError(HTTPStatus.UNAUTHORIZED, "Email or password is incorrect.")
        LOGIN_ATTEMPTS.pop(ip, None)
        token = self.set_session(user["id"])
        self.send_json(
            HTTPStatus.OK,
            {"user": {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}},
            {"Set-Cookie": f"velocity_session={token}; HttpOnly; SameSite=Lax; Path=/; Max-Age={SESSION_SECONDS}"},
        )

    def logout(self) -> None:
        token = self.token_from_cookie()
        if token:
            with connect() as db:
                db.execute("DELETE FROM sessions WHERE tokenHash=?", (hashlib.sha256(token.encode()).hexdigest(),))
        self.send_json(
            HTTPStatus.OK, {"ok": True},
            {"Set-Cookie": "velocity_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"},
        )

    def me(self) -> None:
        user = self.current_user()
        if not user:
            self.send_json(HTTPStatus.OK, {"user": None})
            return
        self.send_json(HTTPStatus.OK, {"user": dict(user)})

    def list_favorites(self) -> None:
        user = self.require_user()
        with connect() as db:
            rows = db.execute(
                """SELECT vehicles.* FROM favorites JOIN vehicles ON vehicles.id=favorites.vehicleId
                WHERE favorites.userId=? AND vehicles.published=1 ORDER BY favorites.createdAt DESC""",
                (user["id"],),
            ).fetchall()
        self.send_json(HTTPStatus.OK, {"vehicles": [public_vehicle(row) for row in rows]})

    def update_favorite(self) -> None:
        user = self.require_user()
        body = self.body_json()
        vehicle_id = str(body.get("vehicleId", ""))
        saved = body.get("saved")
        if not vehicle_id or not isinstance(saved, bool):
            raise APIError(HTTPStatus.BAD_REQUEST, "A vehicle id and saved state are required.")
        with connect() as db:
            exists = db.execute("SELECT 1 FROM vehicles WHERE id=? AND published=1", (vehicle_id,)).fetchone()
            if not exists:
                raise APIError(HTTPStatus.NOT_FOUND, "Vehicle listing was not found.")
            if saved:
                db.execute(
                    "INSERT OR IGNORE INTO favorites (userId,vehicleId,createdAt) VALUES (?,?,?)",
                    (user["id"], vehicle_id, now_iso()),
                )
            else:
                db.execute("DELETE FROM favorites WHERE userId=? AND vehicleId=?", (user["id"], vehicle_id))
        self.send_json(HTTPStatus.OK, {"vehicleId": vehicle_id, "saved": saved})

    def create_inquiry(self) -> None:
        body = self.body_json()
        name = str(body.get("name", "")).strip()
        email = str(body.get("email", "")).strip().lower()
        message = str(body.get("message", "")).strip()
        phone = str(body.get("phone", "")).strip()
        country = str(body.get("country", "")).strip()
        inquiry_type = str(body.get("type", "general")).strip()
        preferred = str(body.get("preferredContact", "email")).strip()
        preferred_date = str(body.get("preferredDate", "")).strip()
        vehicle_id = str(body.get("vehicleId", "")).strip() or None
        if len(name) < 2 or len(name) > 100:
            raise APIError(HTTPStatus.BAD_REQUEST, "Please enter your full name.")
        if not re.fullmatch(r"[^@\s]{1,64}@[^@\s.]+(?:\.[^@\s.]+)+", email):
            raise APIError(HTTPStatus.BAD_REQUEST, "Please enter a valid email address.")
        if len(message) < 10 or len(message) > 3000:
            raise APIError(HTTPStatus.BAD_REQUEST, "Message must be between 10 and 3000 characters.")
        if inquiry_type not in {"general", "vehicle", "viewing", "callback"}:
            raise APIError(HTTPStatus.BAD_REQUEST, "Inquiry type is invalid.")
        if preferred not in {"email", "phone"}:
            raise APIError(HTTPStatus.BAD_REQUEST, "Preferred contact method is invalid.")
        if preferred_date:
            try:
                date_value = datetime.strptime(preferred_date, "%Y-%m-%d").date()
            except ValueError as exc:
                raise APIError(HTTPStatus.BAD_REQUEST, "Preferred date must use YYYY-MM-DD.") from exc
            if date_value < datetime.now(timezone.utc).date():
                raise APIError(HTTPStatus.BAD_REQUEST, "Preferred date must not be in the past.")
        user = self.current_user()
        with connect() as db:
            if vehicle_id and not db.execute(
                "SELECT 1 FROM vehicles WHERE id=? AND published=1", (vehicle_id,)
            ).fetchone():
                raise APIError(HTTPStatus.NOT_FOUND, "Vehicle listing was not found.")
            cursor = db.execute(
                """INSERT INTO inquiries
                (userId,vehicleId,type,name,email,phone,country,preferredContact,preferredDate,message,createdAt)
                VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
                (user["id"] if user else None, vehicle_id, inquiry_type, name, email, phone,
                 country, preferred, preferred_date, message, now_iso()),
            )
        self.send_json(HTTPStatus.CREATED, {"ok": True, "inquiryId": cursor.lastrowid, "emailDelivery": False})

    def account_data(self) -> None:
        user = self.require_user()
        with connect() as db:
            favorites = db.execute(
                """SELECT vehicles.* FROM favorites JOIN vehicles ON vehicles.id=favorites.vehicleId
                WHERE favorites.userId=? ORDER BY favorites.createdAt DESC""", (user["id"],)
            ).fetchall()
            inquiries = db.execute(
                """SELECT id,vehicleId,type,status,preferredDate,createdAt FROM inquiries
                WHERE userId=? ORDER BY id DESC LIMIT 50""", (user["id"],)
            ).fetchall()
        self.send_json(HTTPStatus.OK, {
            "user": dict(user),
            "favorites": [public_vehicle(row) for row in favorites],
            "inquiries": [dict(row) for row in inquiries],
        })

    def update_account(self) -> None:
        user = self.require_user()
        body = self.body_json()
        name = str(body.get("name", "")).strip()
        email = str(body.get("email", "")).strip().lower()
        if len(name) < 2 or len(name) > 80:
            raise APIError(HTTPStatus.BAD_REQUEST, "Name must be between 2 and 80 characters.")
        if not re.fullmatch(r"[^@\s]{1,64}@[^@\s.]+(?:\.[^@\s.]+)+", email):
            raise APIError(HTTPStatus.BAD_REQUEST, "Enter a valid email address.")
        password = str(body.get("newPassword", ""))
        with connect() as db:
            current = db.execute("SELECT * FROM users WHERE id=?", (user["id"],)).fetchone()
            if password:
                if len(password) < 12 or len(password) > 200:
                    raise APIError(HTTPStatus.BAD_REQUEST, "Password must be at least 12 characters.")
                if not verify_password(str(body.get("currentPassword", "")), current["passwordHash"]):
                    raise APIError(HTTPStatus.UNAUTHORIZED, "Current password is incorrect.")
            try:
                if password:
                    db.execute(
                        "UPDATE users SET name=?,email=?,passwordHash=? WHERE id=?",
                        (name, email, hash_password(password), user["id"]),
                    )
                else:
                    db.execute("UPDATE users SET name=?,email=? WHERE id=?", (name, email, user["id"]))
            except sqlite3.IntegrityError as exc:
                raise APIError(HTTPStatus.CONFLICT, "An account with that email already exists.") from exc
        self.send_json(HTTPStatus.OK, {"user": {"id": user["id"], "name": name, "email": email, "role": user["role"]}})

    def admin_overview(self) -> None:
        self.require_user(admin=True)
        with connect() as db:
            values = {
                "totalListings": db.execute("SELECT COUNT(*) FROM vehicles").fetchone()[0],
                "publishedListings": db.execute("SELECT COUNT(*) FROM vehicles WHERE published=1").fetchone()[0],
                "totalInquiries": db.execute("SELECT COUNT(*) FROM inquiries").fetchone()[0],
                "newInquiries": db.execute("SELECT COUNT(*) FROM inquiries WHERE status='new'").fetchone()[0],
            }
        self.send_json(HTTPStatus.OK, values)

    def admin_vehicles(self) -> None:
        self.require_user(admin=True)
        with connect() as db:
            rows = db.execute("SELECT * FROM vehicles ORDER BY createdAt DESC").fetchall()
        self.send_json(HTTPStatus.OK, {"vehicles": [vehicle_dict(row) for row in rows]})

    @staticmethod
    def validate_vehicle(body: dict, existing: dict | None = None) -> dict:
        data = {**(existing or {}), **body}
        required_text = ("brand", "model", "engine", "transmission", "fuel", "drivetrain", "bodyStyle", "dimensions", "condition", "location", "description")
        for field in required_text:
            if not isinstance(data.get(field), str) or not data[field].strip() or len(data[field]) > 1200:
                raise APIError(HTTPStatus.BAD_REQUEST, f"Vehicle field '{field}' is required.")
            data[field] = data[field].strip()
        for field, low, high in (("year", 1950, 2100), ("price", 1, 100_000_000), ("mileage", 0, 2_000_000), ("horsepower", 1, 5000), ("topSpeed", 1, 500), ("acceleration", .1, 60)):
            try:
                number = float(data[field])
            except (KeyError, TypeError, ValueError) as exc:
                raise APIError(HTTPStatus.BAD_REQUEST, f"Vehicle field '{field}' must be numeric.") from exc
            if not low <= number <= high:
                raise APIError(HTTPStatus.BAD_REQUEST, f"Vehicle field '{field}' is outside its allowed range.")
            data[field] = int(number) if field != "acceleration" or number.is_integer() else number
        images = data.get("images", [])
        if not isinstance(images, list) or not 1 <= len(images) <= 8:
            raise APIError(HTTPStatus.BAD_REQUEST, "Provide between 1 and 8 image paths.")
        for image in images:
            if not isinstance(image, str) or not image.startswith("assets/") or ".." in image:
                raise APIError(HTTPStatus.BAD_REQUEST, "Images must use local assets/ paths.")
        features = data.get("features", [])
        if not isinstance(features, list) or len(features) > 30 or any(not isinstance(item, str) or len(item) > 100 for item in features):
            raise APIError(HTTPStatus.BAD_REQUEST, "Vehicle features are invalid.")
        return {
            "brand": data["brand"], "model": data["model"], "year": data["year"],
            "price": data["price"], "mileage": data["mileage"], "engine": data["engine"],
            "horsepower": data["horsepower"], "acceleration": data["acceleration"],
            "topSpeed": data["topSpeed"], "transmission": data["transmission"], "fuel": data["fuel"],
            "drivetrain": data["drivetrain"], "bodyStyle": data["bodyStyle"],
            "dimensions": data["dimensions"], "condition": data["condition"],
            "location": data["location"], "description": data["description"],
            "features": features, "images": images,
            "featured": int(bool(data.get("featured", False))),
            "published": int(bool(data.get("published", True))), "demo": 1,
        }

    def admin_create_vehicle(self) -> None:
        self.require_user(admin=True)
        body = self.body_json()
        vehicle_id = str(body.get("id", "")).strip() or f"demo-{secrets.token_hex(5)}"
        if not re.fullmatch(r"[a-z0-9-]{3,80}", vehicle_id):
            raise APIError(HTTPStatus.BAD_REQUEST, "Vehicle id may contain lowercase letters, digits and hyphens.")
        data = self.validate_vehicle(body)
        data.update({"id": vehicle_id, "createdAt": now_iso()})
        data["features"] = json.dumps(data["features"])
        data["images"] = json.dumps(data["images"])
        with connect() as db:
            try:
                columns = ", ".join(data)
                marks = ", ".join("?" for _ in data)
                db.execute(f"INSERT INTO vehicles ({columns}) VALUES ({marks})", tuple(data.values()))
            except sqlite3.IntegrityError as exc:
                raise APIError(HTTPStatus.CONFLICT, "That vehicle id already exists.") from exc
        self.send_json(HTTPStatus.CREATED, {"vehicle": public_vehicle_by_dict(data)})

    def admin_update_vehicle(self, vehicle_id: str) -> None:
        self.require_user(admin=True)
        body = self.body_json()
        with connect() as db:
            row = db.execute("SELECT * FROM vehicles WHERE id=?", (vehicle_id,)).fetchone()
            if not row:
                raise APIError(HTTPStatus.NOT_FOUND, "Vehicle listing was not found.")
            current = vehicle_dict(row)
            data = self.validate_vehicle(body, current)
            updates = {
                key: value for key, value in data.items()
                if key in {
                    "brand", "model", "year", "price", "mileage", "engine", "horsepower",
                    "acceleration", "topSpeed", "transmission", "fuel", "drivetrain",
                    "bodyStyle", "dimensions", "condition", "location", "description",
                    "features", "images", "featured", "published", "demo",
                }
            }
            updates["features"] = json.dumps(data["features"])
            updates["images"] = json.dumps(data["images"])
            updates["featured"] = int(bool(data["featured"]))
            updates["published"] = int(bool(data["published"]))
            clause = ", ".join(f"{key}=?" for key in updates)
            db.execute(f"UPDATE vehicles SET {clause} WHERE id=?", (*updates.values(), vehicle_id))
            updated = db.execute("SELECT * FROM vehicles WHERE id=?", (vehicle_id,)).fetchone()
        self.send_json(HTTPStatus.OK, {"vehicle": public_vehicle(updated)})

    def admin_delete_vehicle(self, vehicle_id: str) -> None:
        self.require_user(admin=True)
        with connect() as db:
            cursor = db.execute("DELETE FROM vehicles WHERE id=?", (vehicle_id,))
        if cursor.rowcount == 0:
            raise APIError(HTTPStatus.NOT_FOUND, "Vehicle listing was not found.")
        self.send_json(HTTPStatus.OK, {"ok": True})

    def admin_inquiries(self) -> None:
        self.require_user(admin=True)
        with connect() as db:
            rows = db.execute("SELECT * FROM inquiries ORDER BY id DESC LIMIT 200").fetchall()
        self.send_json(HTTPStatus.OK, {"inquiries": [dict(row) for row in rows]})

    def admin_update_inquiry(self, inquiry_id: str) -> None:
        self.require_user(admin=True)
        body = self.body_json()
        status = str(body.get("status", ""))
        note = str(body.get("internalNote", ""))
        if status not in {"new", "contacted", "closed"}:
            raise APIError(HTTPStatus.BAD_REQUEST, "Inquiry status is invalid.")
        if len(note) > 2000:
            raise APIError(HTTPStatus.BAD_REQUEST, "Internal note is too long.")
        with connect() as db:
            cursor = db.execute(
                "UPDATE inquiries SET status=?,internalNote=? WHERE id=?",
                (status, note, int(inquiry_id) if inquiry_id.isdigit() else -1),
            )
        if cursor.rowcount == 0:
            raise APIError(HTTPStatus.NOT_FOUND, "Inquiry was not found.")
        self.send_json(HTTPStatus.OK, {"ok": True})

    def admin_create_article(self) -> None:
        self.require_user(admin=True)
        body = self.body_json()
        fields = ("id", "category", "title", "excerpt", "body", "author", "image")
        data = {field: str(body.get(field, "")).strip() for field in fields}
        if any(not data[field] for field in fields):
            raise APIError(HTTPStatus.BAD_REQUEST, "All article fields are required.")
        if not re.fullmatch(r"[a-z0-9-]{3,80}", data["id"]):
            raise APIError(HTTPStatus.BAD_REQUEST, "Article id may contain lowercase letters, digits and hyphens.")
        if not data["image"].startswith("assets/") or ".." in data["image"]:
            raise APIError(HTTPStatus.BAD_REQUEST, "Article images must use local assets/ paths.")
        image_path = (ROOT / data["image"]).resolve()
        if not image_path.is_relative_to(ROOT / "assets") or not image_path.is_file():
            raise APIError(HTTPStatus.BAD_REQUEST, "Article image must be an existing local asset.")
        if any(len(data[field]) > 12000 for field in ("category", "title", "excerpt", "body", "author")):
            raise APIError(HTTPStatus.BAD_REQUEST, "Article content is too long.")
        minutes = body.get("readingMinutes", 5)
        if not isinstance(minutes, int) or not 1 <= minutes <= 60:
            raise APIError(HTTPStatus.BAD_REQUEST, "Reading time must be between 1 and 60 minutes.")
        published = str(body.get("published", datetime.now().date().isoformat()))
        try:
            datetime.strptime(published, "%Y-%m-%d")
        except ValueError as exc:
            raise APIError(HTTPStatus.BAD_REQUEST, "Publication date must use YYYY-MM-DD.") from exc
        published_state = body.get("publishedState", True)
        if not isinstance(published_state, bool):
            raise APIError(HTTPStatus.BAD_REQUEST, "Published state must be a boolean.")
        with connect() as db:
            try:
                db.execute(
                    """INSERT INTO articles
                    (id,category,title,excerpt,body,author,readingMinutes,published,image,publishedState)
                    VALUES (?,?,?,?,?,?,?,?,?,?)""",
                    (data["id"], data["category"], data["title"], data["excerpt"], data["body"],
                     data["author"], minutes, published, data["image"], int(published_state)),
                )
            except sqlite3.IntegrityError as exc:
                raise APIError(HTTPStatus.CONFLICT, "That article id already exists.") from exc
        self.send_json(HTTPStatus.CREATED, {"ok": True, "id": data["id"]})

    def admin_list_articles(self) -> None:
        self.require_user(admin=True)
        with connect() as db:
            rows = db.execute("SELECT * FROM articles ORDER BY published DESC").fetchall()
        self.send_json(HTTPStatus.OK, {"articles": [dict(row) for row in rows]})

    def admin_update_article(self, article_id: str) -> None:
        self.require_user(admin=True)
        body = self.body_json()
        allowed = {"category", "title", "excerpt", "body", "author", "readingMinutes", "published", "image", "publishedState"}
        updates = {key: value for key, value in body.items() if key in allowed}
        if not updates:
            raise APIError(HTTPStatus.BAD_REQUEST, "Provide at least one article field to update.")
        if "image" in updates and (
            not isinstance(updates["image"], str)
            or not updates["image"].startswith("assets/")
            or ".." in updates["image"]
        ):
            raise APIError(HTTPStatus.BAD_REQUEST, "Article images must use local assets/ paths.")
        if "image" in updates:
            image_path = (ROOT / updates["image"]).resolve()
            if not image_path.is_relative_to(ROOT / "assets") or not image_path.is_file():
                raise APIError(HTTPStatus.BAD_REQUEST, "Article image must be an existing local asset.")
        for field in {"category", "title", "excerpt", "body", "author"} & updates.keys():
            if not isinstance(updates[field], str) or not updates[field].strip() or len(updates[field]) > 12000:
                raise APIError(HTTPStatus.BAD_REQUEST, f"Article field '{field}' is invalid.")
        if "readingMinutes" in updates and (
            not isinstance(updates["readingMinutes"], int) or not 1 <= updates["readingMinutes"] <= 60
        ):
            raise APIError(HTTPStatus.BAD_REQUEST, "Reading time must be between 1 and 60 minutes.")
        if "publishedState" in updates:
            if not isinstance(updates["publishedState"], bool):
                raise APIError(HTTPStatus.BAD_REQUEST, "Published state must be a boolean.")
            updates["publishedState"] = int(updates["publishedState"])
        if "published" in updates and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(updates["published"])):
            raise APIError(HTTPStatus.BAD_REQUEST, "Publication date must use YYYY-MM-DD.")
        if "published" in updates:
            try:
                datetime.strptime(updates["published"], "%Y-%m-%d")
            except ValueError as exc:
                raise APIError(HTTPStatus.BAD_REQUEST, "Publication date must use YYYY-MM-DD.") from exc
        clause = ", ".join(f"{key}=?" for key in updates)
        with connect() as db:
            cursor = db.execute(f"UPDATE articles SET {clause} WHERE id=?", (*updates.values(), article_id))
        if cursor.rowcount == 0:
            raise APIError(HTTPStatus.NOT_FOUND, "Journal article was not found.")
        self.send_json(HTTPStatus.OK, {"ok": True})

    def admin_delete_article(self, article_id: str) -> None:
        self.require_user(admin=True)
        with connect() as db:
            cursor = db.execute("DELETE FROM articles WHERE id=?", (article_id,))
        if cursor.rowcount == 0:
            raise APIError(HTTPStatus.NOT_FOUND, "Journal article was not found.")
        self.send_json(HTTPStatus.OK, {"ok": True})

    def serve_static(self, path: str, head: bool = False) -> None:
        relative = "index.html" if path in ("", "/") else path.lstrip("/")
        candidate = (ROOT / relative).resolve()
        try:
            candidate.relative_to(ROOT)
        except ValueError as exc:
            raise APIError(HTTPStatus.NOT_FOUND, "File was not found.") from exc
        if not candidate.is_file():
            candidate = ROOT / "index.html"
            if path.startswith("/assets/") or path.startswith("/data/"):
                raise APIError(HTTPStatus.NOT_FOUND, "File was not found.")
        content_type = {
            ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
            ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
            ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
            ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon",
        }.get(candidate.suffix.lower(), "application/octet-stream")
        payload = candidate.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("Cache-Control", "no-cache" if candidate.suffix.lower() in {".html", ".js", ".css"} else "public, max-age=86400")
        self.end_headers()
        if not head:
            self.wfile.write(payload)


def public_vehicle_by_dict(data: dict) -> dict:
    result = dict(data)
    result["features"] = json.loads(result["features"]) if isinstance(result["features"], str) else result["features"]
    result["images"] = json.loads(result["images"]) if isinstance(result["images"], str) else result["images"]
    result["featured"] = bool(result["featured"])
    result["published"] = bool(result["published"])
    result["demo"] = True
    result.pop("createdAt", None)
    return result


def main() -> None:
    init_db()
    if len(sys.argv) > 1 and sys.argv[1] == "--create-admin":
        if len(sys.argv) != 3:
            raise SystemExit("Usage: python server.py --create-admin admin@example.com")
        create_admin(sys.argv[2])
        return
    server = ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("VELOCITY_PORT", "8083"))), VelocityHandler)
    print(f"VELOCITY running at http://127.0.0.1:{server.server_port}")
    print(f"SQLite database: {DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping VELOCITY.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
