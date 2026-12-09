#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Compila os temas (temas/*.css + *.tokens.json) para src/gerado/temas.ts, com lint de desempenho.

Formato do CSS fonte:
  /* @janelas sp,menu,qam */   muda as janelas das regras seguintes (padrão: sp)
  .%Modulo.Chave%              classe do Steam com hash, resolvida em tempo de execução pelo
                               registro temas/seletores.json (nome lógico -> chaves do módulo)
O CSS de cada tema = temas/_base.css + temas/<id>.css. Regras e orçamento: docs/PLANO §1.5.
Sai com código 1 se o lint reprovar. Uso: python scripts/dev/compilar_temas.py [--so-lint]
"""

from __future__ import annotations

import base64
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
TEMAS = RAIZ / "temas"
SAIDA = RAIZ / "src" / "gerado" / "temas.ts"
SAIDA_FONTES = RAIZ / "src" / "gerado" / "fontes.ts"
FONTES_DIR = RAIZ / "fontes"  # <id>.woff2 + OFL-<Nome>.txt
JANELAS = ("sp", "menu", "qam")
ORCAMENTO = {"sp": (150, 25 * 1024), "menu": (40, 8 * 1024), "qam": (40, 8 * 1024)}
PULSO = 'html[data-bct-fx="pulso"]'
TRANSICAO_OK = {"transform", "opacity"}
FOCO = (".gpfocus", ":focus", ".gpfocuswithin", "[data-bct-foco]")
PLACEHOLDER = re.compile(r"%([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)%")


@dataclass
class Regra:
    janelas: tuple[str, ...]
    seletor: str
    corpo: str
    origem: str


@dataclass
class Resultado:
    erros: list[str] = field(default_factory=list)


def _sem_comentarios_exceto_diretivas(css: str) -> str:
    return re.sub(r"/\*(?!\s*@janelas)[\s\S]*?\*/", "", css)


def parse(css: str, origem: str) -> list[Regra]:
    """Parser pequeno: regras de topo, diretivas @janelas e at-rules com bloco (mantidas inteiras)."""
    css = _sem_comentarios_exceto_diretivas(css)
    regras, janelas, i, n = [], ("sp",), 0, len(css)
    while i < n:
        m = re.compile(r"\s*/\*\s*@janelas\s+([a-z,\s]+?)\s*\*/").match(css, i)
        if m:
            janelas = tuple(j.strip() for j in m.group(1).split(",") if j.strip())
            bad = [j for j in janelas if j not in JANELAS]
            if bad:
                raise SystemExit(f"{origem}: janela desconhecida {bad}")
            i = m.end()
            continue
        if css[i].isspace():
            i += 1
            continue
        abre = css.find("{", i)
        if abre < 0:
            if css[i:].strip():
                raise SystemExit(f"{origem}: lixo no fim: {css[i:i + 60]!r}")
            break
        seletor = " ".join(css[i:abre].split())
        prof, j = 1, abre + 1
        while j < n and prof:
            prof += {"{": 1, "}": -1}.get(css[j], 0)
            j += 1
        if prof:
            raise SystemExit(f"{origem}: chave sem fechar em {seletor!r}")
        corpo = css[abre + 1:j - 1].strip()
        if not seletor.startswith("@"):
            corpo = " ".join(corpo.split())
        regras.append(Regra(janelas, seletor, corpo, origem))
        i = j
    return regras


def _decls(corpo: str) -> list[tuple[str, str]]:
    out = []
    for d in corpo.split(";"):
        if ":" in d:
            p, v = d.split(":", 1)
            out.append((p.strip().lower(), v.strip().lower()))
    return out


def _ms(v: str) -> float:
    m = re.match(r"([\d.]+)(ms|s)", v)
    return 0 if not m else float(m.group(1)) * (1000 if m.group(2) == "s" else 1)


def lint_regra(r: Regra, registro: dict, res: Resultado) -> None:
    onde = f"{r.origem}: {r.seletor[:70]}"
    err = res.erros.append
    s = r.seletor
    if s.startswith("@"):
        if s.startswith("@import"):
            err(f"{onde}: @import proibido")
        if s.startswith("@keyframes"):
            props = {p for p, _ in _decls(re.sub(r"[^{}]*\{", "", r.corpo).replace("}", ";"))}
            if props - {"opacity", "transform"}:
                err(f"{onde}: keyframes só podem animar opacity/transform (achei {sorted(props)})")
        if "url(http" in r.corpo:
            err(f"{onde}: URL externa proibida")
        return
    sel_sem_attr = re.sub(r"\[[^\]]*\]", "", s)
    if "*" in sel_sem_attr:
        err(f"{onde}: seletor * proibido")
    if ":has(" in s:
        err(f"{onde}: :has() proibido")
    # Exceção única: "itens depois do focado" na fila da Home (o próprio Steam usa .gpfocus ~ ali).
    sem_excecao = sel_sem_attr.replace(".gpfocuswithin:not(:first-child) ~ .Panel", "")
    if "~" in sem_excecao or ":nth-" in s:
        err(f"{onde}: ~ e :nth-* proibidos")
    for mod, chave in PLACEHOLDER.findall(s):
        if f"{mod}.{chave}" not in registro:
            err(f"{onde}: %{mod}.{chave}% não está em temas/seletores.json")
    foco = any(f in s for f in FOCO)
    for p, v in _decls(r.corpo):
        v0 = v.replace("!important", "").strip()
        if p in ("backdrop-filter", "-webkit-backdrop-filter") and v0 != "none":
            err(f"{onde}: backdrop-filter proibido")
        if p == "filter" and v0 != "none":
            err(f"{onde}: filter proibido")
        if p == "will-change":
            err(f"{onde}: will-change proibido")
        if p in ("transform", "transform-style", "perspective") and re.search(
                r"perspective|rotate[xy3]|preserve-3d|translate3d|matrix3d|translatez", v0):
            err(f"{onde}: 3D proibido")
        if p == "perspective":
            err(f"{onde}: perspective proibido")
        if p == "overflow" and v0 in ("hidden", "clip"):
            err(f"{onde}: overflow:hidden proibido (recorte em contêiner de rolagem)")
        if "url(http" in v:
            err(f"{onde}: URL externa proibida")
        if p in ("transition", "transition-property"):
            for parte in v0.split(","):
                prop = parte.split()[0] if parte.split() else ""
                if prop not in TRANSICAO_OK:
                    err(f"{onde}: transição só em transform/opacity (achei {prop!r})")
                for t in re.findall(r"[\d.]+m?s", parte)[:1]:
                    if _ms(t) > 150:
                        err(f"{onde}: transição > 150 ms")
        if p == "transition-duration" and any(_ms(t) > 150 for t in re.findall(r"[\d.]+m?s", v0)):
            err(f"{onde}: transição > 150 ms")
        if p.startswith("animation") and v0 != "none":
            if not s.startswith(PULSO):
                err(f"{onde}: animação só no bloco {PULSO}")
            elif p == "animation" and not re.search(r"\b([2-9]|\d{2,})(\.\d+)?s\b", v0):
                err(f"{onde}: ciclo do foco pulsante tem de ser ≥ 2 s")
        if p == "box-shadow" and v0 != "none":
            if not foco:
                err(f"{onde}: box-shadow só em item focado")
            for sombra in re.split(r",(?![^(]*\))", v0):
                nums = [t.removesuffix("px") for t in re.sub(r"\([^)]*\)", "", sombra).split()
                        if re.fullmatch(r"-?[\d.]+(px)?", t)]
                if len(nums) >= 3 and float(nums[2]) > 16:
                    err(f"{onde}: blur de sombra > 16 px")


def carregar_temas() -> dict:
    base_css = (TEMAS / "_base.css").read_text(encoding="utf-8")
    temas = {}
    for tok in sorted(TEMAS.glob("*.tokens.json")):
        tid = tok.name.split(".")[0]
        meta = json.loads(tok.read_text(encoding="utf-8"))
        css_path = TEMAS / f"{tid}.css"
        css = css_path.read_text(encoding="utf-8") if css_path.exists() else ""
        regras = parse(base_css, "_base.css") + parse(css, css_path.name)
        temas[tid] = (meta, regras)
    return temas


def main(argv: list[str]) -> int:
    registro = json.loads((TEMAS / "seletores.json").read_text(encoding="utf-8"))
    registro.pop("_doc", None)
    temas = carregar_temas()
    res = Resultado()
    saida = {}
    for tid, (meta, regras) in temas.items():
        for r in regras:
            lint_regra(r, registro, res)
        for j in JANELAS:
            sel = [r for r in regras if j in r.janelas]
            tam = sum(len(r.seletor) + len(r.corpo) + 2 for r in sel)
            lim_n, lim_b = ORCAMENTO[j]
            if len(sel) > lim_n or tam > lim_b:
                res.erros.append(f"{tid}/{j}: {len(sel)} regras, {tam} bytes (limite {lim_n} / {lim_b})")
            print(f"{tid:12} {j:4} {len(sel):3} regras {tam / 1024:5.1f} KB")
        saida[tid] = {"meta": meta, "regras": [[list(r.janelas), r.seletor, r.corpo] for r in regras]}
    if res.erros:
        print("\nLINT REPROVOU:", *res.erros, sep="\n  ", file=sys.stderr)
        return 1
    if "--so-lint" not in argv:
        SAIDA.parent.mkdir(parents=True, exist_ok=True)
        SAIDA.write_text("// GERADO por scripts/dev/compilar_temas.py — não editar.\n"
                         "/* eslint-disable */\nimport type { TemaCompilado } from \"../motor/tipos\";\n"
                         f"export const TEMAS: Record<string, TemaCompilado> = {json.dumps(saida, ensure_ascii=False, indent=1)};\n"
                         f"export const SELETORES: Record<string, string[]> = {json.dumps(registro, ensure_ascii=False)};\n",
                         encoding="utf-8")
        dados = {f.stem: base64.b64encode(f.read_bytes()).decode() for f in sorted(FONTES_DIR.glob("*.woff2"))}
        SAIDA_FONTES.write_text("// GERADO por scripts/dev/compilar_temas.py a partir de fontes/*.woff2 (SIL OFL 1.1)"
                                " — não editar.\n"
                                f"export const FONTES_DADOS: Record<string, string> = {json.dumps(dados)};\n",
                                encoding="utf-8")
        tamanhos = ", ".join(f"{k} {len(v) * 3 // 4 // 1024} KB" for k, v in dados.items())
        print(f"\nok -> {SAIDA.relative_to(RAIZ)}, {SAIDA_FONTES.relative_to(RAIZ)} ({tamanhos})")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
