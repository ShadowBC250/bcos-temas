#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Salva um print da janela Big Picture (CDP Page.captureScreenshot, só leitura). Uso: python3 print_bp.py saida.jpg"""
import base64, sys
import cdp
t = next(t for t in cdp.list_targets() if "Big Picture" in t.title)
with cdp.CDPSession(t.ws_url) as s:
    r = s.call("Page.captureScreenshot", format="jpeg", quality=60)
data = r.get("data") or r.get("result", {}).get("data")
open(sys.argv[1], "wb").write(base64.b64decode(data))
print("ok", sys.argv[1])
