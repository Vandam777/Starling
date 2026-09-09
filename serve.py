#!/usr/bin/env python3
"""Cross-platform development server for Starling.

This is a portable port of ``serve.ps1`` (Windows/PowerShell only) so the app
can be developed and demoed on Linux/macOS as well. It:

* serves the static site from the repository root,
* injects ``/starling-store.js`` into any HTML ``<head>`` that lacks it,
* exposes the ``/api/health`` and ``/api/kv`` endpoints backed by SQLite,

so the browser ``localStorage`` -> SQLite persistence layer works identically to
the original PowerShell server.

Usage:
    python3 serve.py [--host HOST] [--port PORT]

The SQLite database is stored outside the web root (never served), defaulting to
``~/.local/share/starling/starling.sqlite``. Override with STARLING_DATA_DIR.

Browser ``localStorage`` is also mirrored to ``data/starling-browser-seed.json``
in this repository so clones and GitHub keep the same data if the local SQLite
file is lost.
"""

import argparse
import json
import os
import re
import sqlite3
import threading
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent
SEED_PATH = ROOT / "data" / "starling-browser-seed.json"

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".webp": "image/webp",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".map": "application/json; charset=utf-8",
}

BLOCKED_EXTENSIONS = {".ps1", ".py", ".sqlite", ".db", ".wal", ".shm"}

_HEAD_RE = re.compile(rb"<head([^>]*)>", re.IGNORECASE)
_ORIGIN_RE = re.compile(r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$", re.IGNORECASE)


class StarlingDb:
    """Minimal thread-safe key/value store, mirroring the PowerShell schema."""

    def __init__(self, path: Path):
        self.path = str(path)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(self.path, check_same_thread=False)
        self._conn.execute("PRAGMA journal_mode=WAL;")
        self._conn.execute("PRAGMA synchronous=NORMAL;")
        self._conn.execute("PRAGMA foreign_keys=ON;")
        self._conn.execute("PRAGMA busy_timeout=5000;")
        self._conn.execute(
            "CREATE TABLE IF NOT EXISTS kv ("
            "  key TEXT PRIMARY KEY NOT NULL,"
            "  value TEXT NOT NULL,"
            "  updated_at TEXT NOT NULL"
            ");"
        )
        self._conn.commit()

    def get_all(self) -> dict:
        with self._lock:
            rows = self._conn.execute("SELECT key, value FROM kv").fetchall()
        return {key: value for key, value in rows}

    def count(self) -> int:
        with self._lock:
            (n,) = self._conn.execute("SELECT COUNT(*) FROM kv").fetchone()
        return int(n)

    def apply(self, upserts: dict, deletes) -> None:
        now = datetime.now(timezone.utc).isoformat()
        with self._lock:
            try:
                self._conn.execute("BEGIN IMMEDIATE;")
                for key in deletes or []:
                    if not key:
                        continue
                    self._conn.execute("DELETE FROM kv WHERE key = ?", (str(key),))
                for key, value in (upserts or {}).items():
                    if not key:
                        continue
                    self._conn.execute(
                        "INSERT OR REPLACE INTO kv(key, value, updated_at) VALUES(?,?,?)",
                        (str(key), "" if value is None else str(value), now),
                    )
                self._conn.commit()
            except Exception:
                self._conn.rollback()
                raise

    def close(self) -> None:
        with self._lock:
            try:
                self._conn.execute("PRAGMA wal_checkpoint(TRUNCATE);")
            except sqlite3.Error:
                pass
            self._conn.close()


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def read_seed_items() -> dict:
    if not SEED_PATH.is_file():
        return {}
    try:
        data = json.loads(SEED_PATH.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    items = data.get("items") if isinstance(data, dict) else None
    if not isinstance(items, dict):
        return {}
    return {str(key): "" if value is None else str(value) for key, value in items.items()}


def import_seed(db: StarlingDb) -> int:
    items = read_seed_items()
    if not items:
        return 0
    db.apply(items, [])
    return len(items)


def export_seed(db: StarlingDb) -> None:
    payload = {
        "savedAt": utc_now(),
        "items": dict(sorted(db.get_all().items())),
    }
    SEED_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp = SEED_PATH.with_suffix(".json.tmp")
    tmp.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    tmp.replace(SEED_PATH)


def data_dir() -> Path:
    override = os.environ.get("STARLING_DATA_DIR")
    if override:
        return Path(override).expanduser()
    base = os.environ.get("XDG_DATA_HOME") or os.path.join(Path.home(), ".local", "share")
    return Path(base) / "starling"


class Handler(BaseHTTPRequestHandler):
    server_version = "StarlingDev/1.0"
    protocol_version = "HTTP/1.1"

    # --- helpers -----------------------------------------------------------
    def _write(self, status: int, body: bytes, content_type: str):
        self.send_response(status)
        if content_type:
            self.send_header("Content-Type", content_type)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _write_json(self, status: int, obj):
        self._write(status, json.dumps(obj).encode("utf-8"), "application/json; charset=utf-8")

    def _is_local_api(self) -> bool:
        host = (self.client_address[0] if self.client_address else "") or ""
        if host not in ("127.0.0.1", "::1", "localhost"):
            return False
        origin = self.headers.get("Origin")
        if origin and not _ORIGIN_RE.match(origin):
            return False
        return True

    # --- HTTP verbs --------------------------------------------------------
    def do_GET(self):
        self._dispatch()

    def do_HEAD(self):
        self._dispatch()

    def do_POST(self):
        path = urlparse(self.path).path
        if path.rstrip("/").lower().startswith("/api/"):
            self._handle_api(path)
        else:
            self._write_json(405, {"ok": False, "error": "method not allowed"})

    def _dispatch(self):
        path = urlparse(self.path).path
        if path.rstrip("/").lower().startswith("/api/") or path.lower() == "/api":
            self._handle_api(path)
        else:
            self._handle_static(path)

    # --- API ---------------------------------------------------------------
    def _handle_api(self, raw_path: str):
        if not self._is_local_api():
            self._write_json(403, {"ok": False, "error": "forbidden"})
            return

        path = raw_path.rstrip("/").lower() or "/"
        db = self.server.db

        if path == "/api/health" and self.command == "GET":
            self._write_json(
                200,
                {
                    "ok": True,
                    "engine": "sqlite3",
                    "path": db.path,
                    "keys": db.count(),
                    "seed": str(SEED_PATH),
                },
            )
            return

        if path == "/api/kv" and self.command == "GET":
            self._write_json(200, {"ok": True, "items": db.get_all()})
            return

        if path == "/api/kv" and self.command == "POST":
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length) if length else b""
            if not raw.strip():
                self._write_json(400, {"ok": False, "error": "empty body"})
                return
            try:
                parsed = json.loads(raw.decode("utf-8"))
            except (ValueError, UnicodeDecodeError):
                self._write_json(400, {"ok": False, "error": "invalid json"})
                return
            items = parsed.get("items") or {}
            deletes = parsed.get("deleteKeys") or []
            if not isinstance(items, dict) or not isinstance(deletes, list):
                self._write_json(400, {"ok": False, "error": "bad shape"})
                return
            db.apply({str(k): v for k, v in items.items()}, [str(k) for k in deletes])
            try:
                export_seed(db)
            except OSError as exc:
                print("Seed export failed: %s" % exc, flush=True)
            self._write_json(200, {"ok": True, "keys": db.count()})
            return

        self._write_json(404, {"ok": False, "error": "not found"})

    # --- Static ------------------------------------------------------------
    def _handle_static(self, raw_path: str):
        rel = unquote(raw_path).lstrip("/")
        if not rel:
            rel = "index.html"

        target = (ROOT / rel).resolve()
        try:
            target.relative_to(ROOT)
        except ValueError:
            self._write(404, b"Not found", "text/plain; charset=utf-8")
            return

        ext = target.suffix.lower()
        if ext in BLOCKED_EXTENSIONS or rel.startswith(".git"):
            self._write(404, b"Not found", "text/plain; charset=utf-8")
            return

        if not target.is_file():
            self._write(404, f"Not found: {rel}".encode("utf-8"), "text/plain; charset=utf-8")
            return

        data = target.read_bytes()
        content_type = MIME_TYPES.get(ext, "application/octet-stream")

        if ext == ".html" and b"starling-store.js" not in data:
            data = _HEAD_RE.sub(
                lambda m: b"<head" + m.group(1) + b'>\n  <script src="/starling-store.js"></script>',
                data,
                count=1,
            )

        self._write(200, data, content_type)

    def log_message(self, fmt, *args):
        # Keep the log concise and on one stream.
        print("%s - %s" % (self.address_string(), fmt % args), flush=True)


def main():
    parser = argparse.ArgumentParser(description="Starling development server")
    parser.add_argument("--host", default=os.environ.get("STARLING_HOST", "0.0.0.0"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("STARLING_PORT", "8765")))
    args = parser.parse_args()

    directory = data_dir()
    directory.mkdir(parents=True, exist_ok=True)
    db_path = directory / "starling.sqlite"
    db = StarlingDb(db_path)
    imported = import_seed(db)

    httpd = ThreadingHTTPServer((args.host, args.port), Handler)
    httpd.db = db
    httpd.daemon_threads = True

    print(f"Serving {ROOT}")
    print(f"SQLite {db_path}")
    print(f"Seed {SEED_PATH}")
    if imported:
        print(f"Loaded {imported} keys from git seed")
    print(f"Listening http://{args.host}:{args.port}/", flush=True)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        httpd.server_close()
        db.close()


if __name__ == "__main__":
    main()
