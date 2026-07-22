#!/usr/bin/env python3
import argparse
import json
import math
import os
import time
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VOICE_LINE_DIR = os.path.expanduser("~/voice-line")
STATE_FILE = os.path.join(VOICE_LINE_DIR, ".voice_state")
WAVEFORM_FILE = os.path.join(VOICE_LINE_DIR, ".voice_waveform")
ALERT_FILE = os.path.join(VOICE_LINE_DIR, ".voice_alert")
WAVEFORM_FRESH_SECONDS = 2.0

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
INDEX_PATH = os.path.join(SCRIPT_DIR, "index.html")

VALID_STATES = ("idle", "listening", "thinking", "speaking")

# Server is strictly read-only on the bus files below; it never writes them.


def read_live_state():
    state = "idle"
    level = 0.0
    alert = os.path.exists(ALERT_FILE)

    try:
        with open(STATE_FILE, "r") as f:
            s = f.read().strip()
        if s in VALID_STATES:
            state = s
    except OSError:
        pass

    live_waveform = False
    try:
        with open(WAVEFORM_FILE, "r") as f:
            data = json.load(f)
        ts = float(data.get("ts", 0))
        samples = data.get("samples") or []
        if samples and (time.time() - ts) <= WAVEFORM_FRESH_SECONDS:
            mean_abs = sum(abs(x) for x in samples) / len(samples)
            level = max(0.0, min(1.0, mean_abs))
            live_waveform = True
    except (OSError, ValueError, TypeError, json.JSONDecodeError):
        pass

    # A live waveform means the voice is speaking no matter what the state file
    # says, so a stray writer stomping the state file mid-speech can't break the show.
    if live_waveform:
        state = "speaking"

    return {"state": state, "level": level, "alert": alert}


MOCK_SEQUENCE = [
    ("idle", 4.0),
    ("listening", 3.0),
    ("thinking", 3.0),
    ("speaking", 6.0),
    ("alert", 2.0),
]
MOCK_TOTAL = sum(d for _, d in MOCK_SEQUENCE)


def mock_state():
    t = time.time() % MOCK_TOTAL
    acc = 0.0
    for name, dur in MOCK_SEQUENCE:
        if t < acc + dur:
            local_t = t - acc
            if name == "alert":
                return {"state": "idle", "level": 0.0, "alert": True}
            if name == "speaking":
                level = 0.5 + 0.35 * abs(math.sin(local_t * 2.6)) + 0.1 * abs(math.sin(local_t * 7.1))
                return {"state": "speaking", "level": max(0.0, min(1.0, level)), "alert": False}
            return {"state": name, "level": 0.05, "alert": False}
        acc += dur
    return {"state": "idle", "level": 0.0, "alert": False}


class Handler(BaseHTTPRequestHandler):
    mock = False

    def _send_json(self, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_index(self):
        try:
            with open(INDEX_PATH, "rb") as f:
                body = f.read()
        except OSError:
            self.send_error(500, "index.html not found")
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path == "/state":
            self._send_json(mock_state() if self.mock else read_live_state())
        elif path in ("/", "/index.html"):
            self._send_index()
        else:
            self.send_error(404)

    def log_message(self, fmt, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mock", action="store_true", help="serve a scripted state loop on port 8778")
    args = parser.parse_args()

    Handler.mock = args.mock
    port = 8778 if args.mock else 8777
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    mode = "mock" if args.mock else "live"
    print(f"voice-visualizer server ({mode}) listening on http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
