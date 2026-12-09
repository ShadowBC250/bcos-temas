#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
# Emergência do BCOS Temas: desliga o tema AO VIVO em todas as janelas do Steam (via CDP local,
# porta 8080) e grava "ativo": false na configuração, para continuar desligado depois de reiniciar.
# Não precisa de sudo. Uso: ~/scripts/temas/bcos-temas-desligar.sh
set -u
CFG="$HOME/homebrew/settings/bcos-temas/config.json"
python3 - "$CFG" <<'PY'
import json, os, socket, base64, sys, urllib.request
cfg = sys.argv[1]
if os.path.exists(cfg):
    try:
        d = json.load(open(cfg, encoding="utf-8")); d["ativo"] = False
        json.dump(d, open(cfg, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("config: ativo=false")
    except Exception as e:
        print("config: não deu para gravar:", e)
JS = ("(()=>{let n=0;for(const id of ['bct-base','bct-vars']){const s=document.getElementById(id);"
      "if(s){if(s.sheet)s.sheet.disabled=true;s.remove();n++;}}"
      "for(const a of ['data-bct','data-bct-fx','data-bct-home','data-bct-variante','data-bct-fonte'])"
      "document.documentElement.removeAttribute(a);return n;})()")
def ws_eval(url, expr):
    host, rest = url[len("ws://"):].split("/", 1)
    h, p = host.split(":")
    s = socket.create_connection((h, int(p)), timeout=5)
    key = base64.b64encode(os.urandom(16)).decode()
    s.sendall((f"GET /{rest} HTTP/1.1\r\nHost: {host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
               f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
    buf = b""
    while b"\r\n\r\n" not in buf:
        buf += s.recv(4096)
    msg = json.dumps({"id": 1, "method": "Runtime.evaluate", "params": {"expression": expr, "returnByValue": True}}).encode()
    mask = os.urandom(4)
    hdr = bytes([0x81]) + (bytes([0x80 | len(msg)]) if len(msg) < 126 else bytes([0x80 | 126]) + len(msg).to_bytes(2, "big"))
    s.sendall(hdr + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(msg)))
    s.recv(65536)  # espera a resposta antes de fechar
    s.close()
try:
    alvos = json.load(urllib.request.urlopen("http://127.0.0.1:8080/json", timeout=3))
except OSError as e:
    sys.exit(f"Steam não respondeu na porta 8080 ({e}); a config já foi gravada, reinicie o Steam.")
n = 0
for t in alvos:
    if t.get("url", "").startswith("about:blank") or "Big Picture" in t.get("title", ""):
        try:
            ws_eval(t["webSocketDebuggerUrl"], JS); n += 1
        except Exception as e:
            print("falhou em", t.get("title"), e)
print(f"tema desligado em {n} janela(s)")
PY
