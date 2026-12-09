#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Fase 0 do BCOS Temas: mede o custo de cada tema do CSS Loader e de cada tipo de efeito.

Tudo em memória, só na janela Big Picture: liga/desliga os <style> do CSS Loader (sheet.disabled)
por grupo de tema e, opcionalmente, injeta um <style id="bct-fase0"> de teste. No fim (ou em erro)
restaura tudo; reiniciar o Steam também restaura. Nada é gravado em disco.

Uso (na BC):
  PYTHONPATH=~/.local/lib/bcos-game-hub/current:~/scripts/diagnostico python3 fase0.py mapa
  ... fase0.py bench [--reps=3] [--secs=30] [--mode=down] CENARIO [CENARIO ...]
  ... fase0.py tokens        (troca uma variável em :root 10x e mede)
Cenários: todos, nenhum, so:<grupo>[+<grupo>], fx:<efeito>@<cenário-base>, sint (nenhum + CSS sintético).
"""

import json
import signal
import statistics
import sys
import time

import ui_nav_bench as nb
from bcos_hub.steam import cdp

# Grupo -> trechos que identificam os <style> do grupo (primeiro que casar vence; ordem importa)
GRUPOS = [
    ("outrun", ["--custom-sp-"]),
    ("round", ["--round-radius-size"]),
    ("tilted", ["--ren-", "Offset the most recent tile"]),
    ("slh", ["--SLH-", "Screen Height"]),
    ("nofocus", ["Library Item Box"]),
    ("arthero", ["--met-", "backdrop-filter: none", "mask-image", "100vh!important",
                 "--scale-value", "margin-left: -21.5vw", "align-items: center; display: flex", ".BasicUI ._3gwMkKp82"]),
]

CLASSIFY = """(() => { const U = /^[0-9a-f]{8}-[0-9a-f]{4}-/; const G = %s; const out = [];
  for (const e of document.querySelectorAll('style')) { if (!U.test(e.id)) continue;
    const t = e.textContent; let g = 'arthero';
    for (const [n, keys] of G) { if (keys.some(k => t.includes(k))) { g = n; break; } }
    e.dataset.bctGrupo = g; out.push([g, e.sheet ? e.sheet.cssRules.length : 0, t.length]); }
  return JSON.stringify(out); })()""" % json.dumps(GRUPOS)

SET = """((on) => { const U = /^[0-9a-f]{8}-[0-9a-f]{4}-/; let n = 0;
  for (const e of document.querySelectorAll('style')) { if (!U.test(e.id) || !e.sheet) continue;
    const ligado = on === 'todos' || on.includes(e.dataset.bctGrupo); e.sheet.disabled = !ligado; if (ligado) n++; }
  return n; })(%s)"""

EXTRA = """((css) => { let s = document.getElementById('bct-fase0');
  if (!css) { if (s) s.remove(); return 0; }
  if (!s) { s = document.createElement('style'); s.id = 'bct-fase0'; document.head.appendChild(s); }
  s.textContent = css; return s.sheet.cssRules.length; })(%s)"""

# Sobrescritas por tipo de efeito (o seletor * aqui é só para o teste; custa pouco perto do que desliga)
FX = {
    "anim": "*,*::before,*::after{animation:none!important;transition:none!important}",
    "filter": "*,*::before,*::after{filter:none!important;backdrop-filter:none!important}",
    "shadow": "*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}",
    "radius": "*,*::before,*::after{border-radius:0!important}",
    "tudo": "*,*::before,*::after{animation:none!important;transition:none!important;filter:none!important;"
            "box-shadow:none!important;border-radius:0!important}",
}

# CSS sintético no orçamento do plano: ~150 regras só com cores/raios/bordas em variáveis,
# aplicadas a classes reais da tela (pegas do DOM na hora).
SINT = """(() => { const cls = new Set(); for (const e of document.querySelectorAll('[class]'))
    for (const c of e.classList) if (/_[A-Za-z0-9-]{5}$/.test(c)) cls.add(c);
  const list = [...cls].slice(0, 150); const props = ['color:var(--bct-texto)', 'background-color:var(--bct-superficie)',
    'border-radius:var(--bct-raio)', 'border-color:var(--bct-destaque)'];
  const css = ':root{--bct-texto:#e8eaf0;--bct-superficie:#1b2030;--bct-raio:8px;--bct-destaque:#3d7bff}' +
    list.map((c, i) => '.' + CSS.escape(c) + '{' + props[i %% 4] + '}').join('');
  return css; })()"""


def bp():
    return cdp.CDPSession(nb.big_picture().ws_url)


def classify():
    with bp() as s:
        return json.loads(s.evaluate(CLASSIFY))


def apply(cenario):
    """Aplica um cenário na janela Big Picture. Devolve (estilos_ligados, regras_extra)."""
    extra = None
    if cenario.startswith("fx:"):
        fx, base = cenario[3:].split("@", 1)
        extra, cenario = FX[fx], base
    with bp() as s:
        if cenario == "sint":
            on, extra = [], s.evaluate(SINT)
        elif cenario == "todos":
            on = "todos"
        elif cenario == "nenhum":
            on = []
        elif cenario.startswith("so:"):
            on = cenario[3:].split("+")
        else:
            raise SystemExit(f"cenário desconhecido: {cenario}")
        n = s.evaluate(SET % json.dumps(on))
        r = s.evaluate(EXTRA % json.dumps(extra))
    return n, r


def restore():
    with bp() as s:
        s.evaluate(SET % json.dumps("todos"))
        s.evaluate(EXTRA % "null")


# Protetor de tela do Steam: entra após N s sem uso LOCAL (teclas via CDP não contam) e, enquanto está
# na tela, a navegação não anda — a medição sairia "perfeita" e falsa. Durante a medição o tempo vai a 0
# só em memória (o Steam não grava) e o protetor que já estiver na tela é dispensado; no fim volta ao valor
# original. Reiniciar o Steam também restaura.
PROTETOR_OFF = """(() => { const s = settingsStore.m_ClientSettings; const a = s.system_idle_screensaver_ac_sec;
  s.system_idle_screensaver_ac_sec = 0; const m = DFL.findClassModule(m => m.ScreensaverContainer && m.NavRoot);
  return JSON.stringify([a, m ? m.Browser : null]); })()"""
PROTETOR_RESTAURA = "(() => { settingsStore.m_ClientSettings.system_idle_screensaver_ac_sec = %d; return 1; })()"
# Na janela Big Picture: acha o elemento do protetor e zera o estado "ativo" (useState) do componente que o monta.
PROTETOR_SAIR = """((cls) => { const el = cls && document.querySelector('.' + CSS.escape(cls)); if (!el) return 'ausente';
  const k = Object.keys(el).find(x => x.startsWith('__reactFiber')); let f = el[k];
  for (let i = 0; i < 20 && f; i++, f = f.return) { const t = f.type, h = f.memoizedState;
    if (typeof t === 'function' && h && h.queue && typeof h.queue.dispatch === 'function' && h.memoizedState === true
        && (t.displayName || t.name) === 'cA') { h.queue.dispatch(false); return 'dispensado'; } }
  return 'não dispensado'; })(%s)"""
_protetor_original = None
FOCO = """(() => { const f = document.querySelector('.gpfocus'); if (!f) return 'sem foco';
  const r = f.getBoundingClientRect(); return Math.round(r.top) + ',' + Math.round(r.left); })()"""


def foco_anda() -> bool:
    """Confere que a navegação responde: uma seta para baixo tem de mover o foco (e volta)."""
    with bp() as s:
        a = s.evaluate(FOCO)
        nb.press(s, "ArrowDown"); time.sleep(0.5)
        b = s.evaluate(FOCO)
        nb.press(s, "ArrowUp"); time.sleep(0.3)
    return a != b and b != "sem foco"


def protetor_off() -> str:
    """Zera o tempo do protetor (memória) e dispensa o que estiver na tela. Devolve o estado."""
    global _protetor_original
    with cdp.CDPSession(cdp.shared_context().ws_url) as sh:
        orig, cls = json.loads(sh.evaluate(PROTETOR_OFF))
    if _protetor_original is None:
        _protetor_original = int(orig or 0) or 300
    with bp() as s:
        estado = s.evaluate(PROTETOR_SAIR % json.dumps(cls))
    if estado == "dispensado":
        time.sleep(1)
    return estado


def protetor_restaura():
    if _protetor_original is not None:
        with cdp.CDPSession(cdp.shared_context().ws_url) as sh:
            sh.evaluate(PROTETOR_RESTAURA % _protetor_original)


def pick_collections():
    with cdp.CDPSession(cdp.shared_context().ws_url) as shared:
        cols = json.loads(shared.evaluate(nb.PICK))
    small = next(c for c in cols if c[2] >= 10)
    return [small, cols[-1]]


def bench(cenarios, reps, secs, mode):
    classify()
    cols = pick_collections()[1:]  # a coleção pequena é uma linha só: a seta não move o foco, não mede nada
    print(f"# {time.strftime('%d/%m %H:%M')} modo={mode} reps={reps} secs={secs} coleções="
          + ", ".join(f"{c[1]} ({c[2]})" for c in cols), flush=True)
    try:
        print(f"# protetor de tela: {protetor_off()} (original {_protetor_original} s)", flush=True)
        apply("todos")
        nb.run(cols[0][0], 10, mode)  # aquecimento descartado
        for cen in cenarios:
            n, r = apply(cen)
            for cid, name, size in cols:
                runs = []
                for _ in range(reps):
                    p = protetor_off()
                    if p not in ("ausente", "dispensado"):
                        print(f"# AVISO protetor: {p}", flush=True)
                    x = nb.run(cid, secs, mode)
                    x["andou"] = foco_anda()
                    runs.append(x)
                med = {k: statistics.median(x[k] for x in runs) for k in ("long", "long_ms", "p95", "over50", "frames")}
                print(json.dumps({"hora": time.strftime("%H:%M:%S"), "cenario": cen, "estilos": n, "extra_regras": r, "colecao": name, "jogos": size,
                                  "mediana": med, "runs": [[x["long"], round(x["long_ms"])] for x in runs],
                                  "andou": [x["andou"] for x in runs]}, ensure_ascii=False), flush=True)
    finally:
        restore()
        protetor_restaura()
        print("# restaurado", flush=True)


TOKENS = """(async () => { const r = document.documentElement; const L = []; const obs = new PerformanceObserver(l => {
    for (const e of l.getEntries()) L.push(e.duration); }); obs.observe({entryTypes: ['longtask']});
  const t = []; const cores = ['#3d7bff', '#e0483e', '#2fbf71', '#f5b301', '#a35cff'];
  for (let i = 0; i < 10; i++) { const a = performance.now(); r.style.setProperty('--bct-destaque', cores[i %% 5]);
    getComputedStyle(document.body).color; document.body.offsetHeight; t.push(performance.now() - a);
    await new Promise(z => setTimeout(z, 300)); }
  r.style.removeProperty('--bct-destaque'); obs.disconnect();
  return JSON.stringify({recalc_ms: t.map(x => +x.toFixed(1)), long: L.length, long_ms: L.reduce((a, b) => a + b, 0)}); })()"""


def tokens():
    classify()
    try:
        protetor_off()
        for cen in ("nenhum", "sint", "todos"):
            apply(cen)
            time.sleep(1)
            with bp() as s:
                res = s.call("Runtime.evaluate", expression=TOKENS, awaitPromise=True, returnByValue=True)
            print(cen, res.get("result", {}).get("value", res), flush=True)
    finally:
        restore()
        protetor_restaura()
        print("# restaurado", flush=True)


def main(argv):
    cmd = argv.pop(0)
    if cmd == "mapa":
        rows = classify()
        tot = {}
        for g, rules, size in rows:
            a = tot.setdefault(g, [0, 0, 0])
            a[0] += 1; a[1] += rules; a[2] += size
        for g, (n, rules, size) in tot.items():
            print(f"{g:8} estilos={n:2} regras={rules:4} kb={size / 1024:.1f}")
        return
    if cmd == "tokens":
        return tokens()
    opts = {a.split("=")[0][2:]: (a.split("=", 1) + [""])[1] for a in argv if a.startswith("--")}
    cen = [a for a in argv if not a.startswith("--")]
    if "intercalar" in opts:  # mede "nenhum" antes de cada cenário: compara vizinhos e anula a deriva do Steam
        cen = [x for c in cen for x in ("nenhum", c)] + ["nenhum"]
    bench(cen, int(opts.get("reps", 3)), float(opts.get("secs", 30)), opts.get("mode", "down"))


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, lambda *a: sys.exit(143))  # garante o finally (restaura) ao parar o serviço
    main(sys.argv[1:])
