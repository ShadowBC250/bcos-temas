#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Sonda somente leitura do Steam (CDP). Uso: python3 sonda.py <arquivo.js> [alvo]
alvo: shared (padrão) | bp | <trecho do título>. Imprime o valor devolvido pela expressão do arquivo."""

import sys

import cdp


def alvo(nome: str):
    if nome == "shared":
        return cdp.shared_context()
    if nome == "bp":
        nome = "Big Picture"
    return next(t for t in cdp.list_targets() if nome in t.title)


def main() -> None:
    js = open(sys.argv[1], encoding="utf-8").read()
    t = alvo(sys.argv[2] if len(sys.argv) > 2 else "shared")
    with cdp.CDPSession(t.ws_url) as s:
        r = s.call("Runtime.evaluate", expression=js, awaitPromise=True, returnByValue=True)
    res = r.get("result", r)
    print(res.get("value", res) if isinstance(res, dict) else res)


if __name__ == "__main__":
    main()
