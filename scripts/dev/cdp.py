# SPDX-License-Identifier: GPL-3.0-or-later
"""Minimal Chrome DevTools Protocol client for the Steam client (stdlib only).

The Steam client exposes CDP on 127.0.0.1:8080 when remote debugging is on
(Decky Loader turns it on). The hub uses it only as a fallback bridge and for
the store login pages (docs/DECISOES.md, decisions 23 and 24). Only loopback
addresses are accepted.
"""

from __future__ import annotations

import base64
import json
import os
import socket
import struct
import urllib.request
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlsplit

DEFAULT_PORT = 8080
SHARED_CONTEXT_TITLES = ("SharedJSContext",)
MAX_FRAME = 64 << 20


class CDPError(Exception):
    pass


@dataclass(frozen=True)
class Target:
    id: str
    title: str
    url: str
    ws_url: str


def _loopback_only(url: str) -> None:
    host = urlsplit(url).hostname
    if host not in ("127.0.0.1", "localhost", "::1"):
        raise CDPError(f"refusing non-loopback CDP endpoint {host!r}")


def list_targets(port: int = DEFAULT_PORT, timeout: float = 3) -> list[Target]:
    url = f"http://127.0.0.1:{port}/json"
    try:
        with urllib.request.urlopen(url, timeout=timeout) as resp:  # noqa: S310 - loopback
            data = json.load(resp)
    except OSError as exc:
        raise CDPError(f"Steam remote debugging is not reachable on port {port}: {exc}") from exc
    return [
        Target(t.get("id", ""), t.get("title", ""), t.get("url", ""), t.get("webSocketDebuggerUrl", ""))
        for t in data
        if t.get("webSocketDebuggerUrl")
    ]


def shared_context(port: int = DEFAULT_PORT) -> Target:
    for target in list_targets(port):
        if target.title in SHARED_CONTEXT_TITLES:
            return target
    raise CDPError("Steam SharedJSContext not found (is the Steam client running?)")


# -- WebSocket framing (RFC 6455, client side) ----------------------------------

def encode_frame(payload: bytes, opcode: int = 0x1, mask_key: bytes | None = None) -> bytes:
    mask_key = os.urandom(4) if mask_key is None else mask_key
    header = bytearray([0x80 | opcode])
    n = len(payload)
    if n < 126:
        header.append(0x80 | n)
    elif n < 1 << 16:
        header.append(0x80 | 126)
        header += struct.pack("!H", n)
    else:
        header.append(0x80 | 127)
        header += struct.pack("!Q", n)
    masked = bytes(b ^ mask_key[i % 4] for i, b in enumerate(payload))
    return bytes(header) + mask_key + masked


def decode_frame(read) -> tuple[int, bool, bytes]:
    """Read one frame with ``read(n) -> bytes``; returns (opcode, fin, payload)."""
    b1, b2 = read(2)
    fin, opcode = bool(b1 & 0x80), b1 & 0x0F
    n = b2 & 0x7F
    if n == 126:
        (n,) = struct.unpack("!H", read(2))
    elif n == 127:
        (n,) = struct.unpack("!Q", read(8))
    if n > MAX_FRAME:
        raise CDPError("CDP frame too large")
    mask = read(4) if b2 & 0x80 else None
    data = read(n) if n else b""
    if mask:
        data = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
    return opcode, fin, data


class CDPSession:
    """One WebSocket connection to one CDP target. Not thread-safe."""

    def __init__(self, ws_url: str, timeout: float = 15) -> None:
        _loopback_only(ws_url)
        parts = urlsplit(ws_url)
        self.sock = socket.create_connection((parts.hostname, parts.port or 80), timeout=timeout)
        self._buf = b""
        self._next_id = 0
        key = base64.b64encode(os.urandom(16)).decode()
        request = (
            f"GET {parts.path or '/'} HTTP/1.1\r\nHost: {parts.hostname}:{parts.port}\r\n"
            "Upgrade: websocket\r\nConnection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(request.encode())
        head = b""
        while b"\r\n\r\n" not in head:
            chunk = self.sock.recv(4096)
            if not chunk:
                raise CDPError("CDP handshake closed")
            head += chunk
        head, self._buf = head.split(b"\r\n\r\n", 1)
        if b" 101 " not in head.split(b"\r\n", 1)[0]:
            raise CDPError("CDP handshake refused")

    def _read(self, n: int) -> bytes:
        while len(self._buf) < n:
            chunk = self.sock.recv(max(65536, n - len(self._buf)))
            if not chunk:
                raise CDPError("CDP connection closed")
            self._buf += chunk
        out, self._buf = self._buf[:n], self._buf[n:]
        return out

    def _recv_message(self) -> dict[str, Any]:
        parts = []
        while True:
            opcode, fin, data = decode_frame(self._read)
            if opcode == 0x8:
                raise CDPError("CDP connection closed by Steam")
            if opcode == 0x9:  # ping
                self.sock.sendall(encode_frame(data, opcode=0xA))
                continue
            if opcode in (0x1, 0x0, 0x2):
                parts.append(data)
                if fin:
                    return json.loads(b"".join(parts))

    def call(self, method: str, **params: Any) -> dict[str, Any]:
        self._next_id += 1
        msg_id = self._next_id
        self.sock.sendall(encode_frame(json.dumps({"id": msg_id, "method": method, "params": params}).encode()))
        while True:
            msg = self._recv_message()
            if msg.get("id") == msg_id:
                if "error" in msg:
                    raise CDPError(f"{method}: {msg['error'].get('message')}")
                return msg.get("result", {})

    def evaluate(self, expression: str, timeout_ms: int = 60000) -> Any:
        """Run JavaScript (promises awaited) and return its JSON value."""
        result = self.call("Runtime.evaluate", expression=expression, awaitPromise=True,
                           returnByValue=True, timeout=timeout_ms)
        if "exceptionDetails" in result:
            details = result["exceptionDetails"]
            text = details.get("exception", {}).get("description") or details.get("text")
            raise CDPError(f"JavaScript error: {text}")
        return result.get("result", {}).get("value")

    def close(self) -> None:
        try:
            self.sock.sendall(encode_frame(b"", opcode=0x8))
        except OSError:
            pass
        self.sock.close()

    def __enter__(self) -> "CDPSession":
        return self

    def __exit__(self, *exc: object) -> None:
        self.close()


def shortcut_game_id(appid: int) -> str:
    """64-bit gameID Steam uses to run a non-Steam shortcut."""
    return str(((appid & 0xFFFFFFFF) << 32) | 0x02000000)
