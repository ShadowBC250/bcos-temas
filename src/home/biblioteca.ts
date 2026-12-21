// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Biblioteca do Steam com os cards dos temas (0.5.1, desenho aprovado em 07/12 — previa/prints/v5):
 *   - cada card vira um QUADRADO com o fundo do jogo + logo (a mesma arte da Home), nome embaixo
 *     (Switch: balão com o nome só no focado), contorno de foco do tema; o brilho/contorno do Steam some;
 *   - a grade fica mais densa (8 por linha, vão curto entre linhas).
 *
 * A grade de jogos do Steam é virtual (só desenha as linhas visíveis) e calcula sozinha o tamanho das células;
 * por isso o espaçamento NÃO pode ser mudado só por CSS (as linhas sairiam do lugar ao rolar). Aqui a própria
 * classe da grade é ajustada (largura/altura da célula, vãos e colunas), de forma consistente em todas as contas
 * dela. Tudo com try/catch: qualquer erro devolve o cálculo original do Steam.
 *
 * Os blocos do plugin Abas de Consoles (.abasbc-*) não são virtuais: só recebem CSS e a mesma arte.
 * Nada é trocado de lugar no DOM do Steam: só acrescentamos um <div> de arte e um nome dentro de cada card.
 */
import { findSP } from "@decky/ui";
import { resolverNome } from "../motor/seletores";
import { jogoPorId } from "./dados";
import { Layout } from "./tipos";
import { cssMenuSteam } from "./menuSteam";
import { aoMudarNexo, CSS_SELO, TEXTO_SELO, updateDe } from "./nexo";

type Medidas = { colunas: number; vaoColuna: number; vaoLinha: number; rotulo: number; minimo: number };
const MEDIDAS: Record<Layout, Medidas> = {
  ps5: { colunas: 8, vaoColuna: 20, vaoLinha: 16, rotulo: 50, minimo: 120 },
  xbox: { colunas: 8, vaoColuna: 20, vaoLinha: 16, rotulo: 50, minimo: 120 },
  switch: { colunas: 8, vaoColuna: 20, vaoLinha: 23, rotulo: 30, minimo: 120 },
  // Prisma: 7 por linha (cards maiores, prévia aprovada 09/12), nome só no focado num balão de vidro
  prisma: { colunas: 7, vaoColuna: 20, vaoLinha: 22, rotulo: 34, minimo: 120 },
};

let layout: Layout | null = null;
let obs: MutationObserver | null = null;
let docAtual: Document | null = null;
let agendado = 0;
aoMudarNexo(() => agendar()); // selo "Update": redecora quando a nexo-ponte muda
const instancias = new Set<any>();

const cls = (n: string) => resolverNome(n);
const sel = (n: string) => {
  const c = cls(n);
  return c ? "." + CSS.escape(c) : null;
};

function spDoc(): Document | null {
  try {
    return findSP()?.document ?? null;
  } catch {
    return null;
  }
}

/* ======================================================================== grade virtual do Steam */
type Cfg = { n: number; w: number; h: number; gc: number; gr: number };

const cacheCfg = new WeakMap<any, { t: number; l: Layout | null; c: Cfg | null }>();
function cfgDe(inst: any): Cfg | null {
  const agora = performance.now();
  const c = cacheCfg.get(inst);
  if (c && c.l === layout && agora - c.t < 250) return c.c;
  const r = calcularCfg(inst);
  // sem medida (grade ainda sem largura no 1º render): não guarda, para a próxima chamada medir de novo
  if (r) cacheCfg.set(inst, { t: agora, l: layout, c: r });
  else cacheCfg.delete(inst);
  return r;
}

function calcularCfg(inst: any): Cfg | null {
  try {
    if (!layout) return null;
    const p = inst.props;
    if (!p || !(p.childHeight > p.childWidth * 1.2)) return null; // só grades de capas em pé (jogos)
    const el: HTMLElement | null = inst.m_elGrid?.current ?? null;
    if (!el || !el.isConnected || typeof el.getBoundingClientRect !== "function") return null;
    const raiz = sel("Biblioteca.Raiz");
    if (!raiz || !el.closest(raiz)) return null;
    const m = MEDIDAS[layout];
    const largura = el.getBoundingClientRect().width - (p.paddingLeft || 0) - (p.paddingRight || 0);
    if (!(largura > 200)) return null;
    let n = m.colunas;
    let w = Math.floor((largura - (n - 1) * m.vaoColuna) / n);
    if (w < m.minimo) {
      n = Math.max(1, Math.floor((largura + m.vaoColuna) / (m.minimo + m.vaoColuna)));
      w = Math.floor((largura - (n - 1) * m.vaoColuna) / n);
    }
    return { n, w, h: w + m.rotulo, gc: m.vaoColuna, gr: m.vaoLinha };
  } catch {
    return null;
  }
}

/** Roda fn com props.iItemsPerRow trocado pelo nosso número de colunas (e devolve o original depois). */
function comColunas(fn: Function) {
  return function (this: any, ...a: any[]) {
    let cfg: Cfg | null = null;
    try {
      cfg = cfgAtual(this);
    } catch {
      cfg = null;
    }
    const cru = this.props;
    if (!cfg || !cru || cru.iItemsPerRow === cfg.n) return fn.apply(this, a);
    this.props = { ...cru, iItemsPerRow: cfg.n };
    try {
      return fn.apply(this, a);
    } catch (e) {
      this.props = cru;
      return fn.apply(this, a);
    } finally {
      this.props = cru;
    }
  };
}

function trocarGetter(proto: any, nome: string, f: (inst: any, cfg: Cfg) => number) {
  const d = Object.getOwnPropertyDescriptor(proto, nome);
  if (!d?.get) return;
  const orig = d.get;
  Object.defineProperty(proto, nome, {
    configurable: true,
    enumerable: d.enumerable,
    get() {
      const cfg = cfgAtual(this);
      return cfg ? f(this, cfg) : orig.call(this);
    },
  });
}

type Api = { cfg: (i: any) => Cfg | null; montou: (i: any) => void; saiu: (i: any) => void };
const G = globalThis as any;
G.__bctGradeApi = {
  cfg: (i: any) => cfgDe(i),
  montou: (i: any) => aoMontar(i),
  saiu: (i: any) => instancias.delete(i),
} as Api;
const api = (): Api | null => G.__bctGradeApi ?? null;
const cfgAtual = (i: any): Cfg | null => {
  try {
    return api()?.cfg(i) ?? null;
  } catch {
    return null;
  }
};

function aoMontar(inst: any) {
  instancias.add(inst);
  // 1º render sai com as medidas do Steam (a grade ainda não tinha largura): refaz assim que montar (relato 09/12)
  const refazer = () => {
    if (inst.m_elGrid?.current?.isConnected) {
      cacheCfg.delete(inst);
      refazerGrade(inst);
    }
  };
  try {
    (inst.m_elGrid?.current?.ownerDocument?.defaultView ?? window).requestAnimationFrame(refazer);
    setTimeout(refazer, 250);
    setTimeout(refazer, 800);
  } catch {
    /* ok */
  }
}

/* O protótipo da grade é do Steam e sobrevive quando o plugin é recarregado (atualização a quente, reinício
 * do Decky). Antes (0.5.1–0.7.0) o remendo guardava as funções da cópia do módulo que o instalou: depois de
 * uma recarga, a cópia nova via "já remendado" e a grade ficava com as medidas do Steam em todos os temas.
 * Agora o remendo (marca __bct2) só consulta G.__bctGradeApi, que cada carga do módulo atualiza. */
function remendar(proto: any): boolean {
  if (proto.__bct2) return true;
  if (typeof proto.GetGridStyle !== "function" || typeof proto.ComputeLayout !== "function" || typeof proto.render !== "function") return false;
  for (const g of ["fScaledChildWidth", "fScaledChildHeight", "fScaledPaddedChildHeight", "fScaledPaddedChildWidth"])
    if (!Object.getOwnPropertyDescriptor(proto, g)?.get) return false;
  trocarGetter(proto, "fScaledChildWidth", (_i, c) => c.w);
  trocarGetter(proto, "fScaledChildHeight", (_i, c) => c.h);
  trocarGetter(proto, "fScaledPaddedChildHeight", (_i, c) => c.h + c.gr);
  trocarGetter(proto, "fScaledPaddedChildWidth", (_i, c) => c.w + c.gc);
  const estilo = proto.GetGridStyle;
  proto.GetGridStyle = function (this: any, w: number, h: number) {
    const s = estilo.call(this, w, h);
    try {
      const cfg = cfgAtual(this);
      if (cfg) return { ...s, gridColumnGap: cfg.gc, gridRowGap: cfg.gr };
    } catch {
      /* original */
    }
    return s;
  };
  proto.render = comColunas(proto.render);
  proto.ComputeLayout = comColunas(proto.ComputeLayout);
  const montou = proto.componentDidMount;
  proto.componentDidMount = function (this: any, ...a: any[]) {
    const r = montou?.apply(this, a);
    try {
      api()?.montou(this);
    } catch {
      /* ok */
    }
    return r;
  };
  const saiu = proto.componentWillUnmount;
  proto.componentWillUnmount = function (this: any, ...a: any[]) {
    try {
      api()?.saiu(this);
    } catch {
      /* ok */
    }
    return saiu?.apply(this, a);
  };
  proto.__bct2 = true;
  return true;
}

/** Acha a instância da grade (componente de classe) a partir do <div> dela, pela fibra do React. */
function instanciaDaGrade(el: Element): any {
  const k = Object.keys(el).find((x) => x.startsWith("__reactFiber"));
  let f = k ? (el as any)[k] : null;
  for (let i = 0; f && i < 12; i++, f = f.return) {
    const s = f.stateNode;
    if (s && typeof s.GetGridStyle === "function" && typeof s.ComputeLayout === "function") return s;
  }
  return null;
}

function refazerGrade(inst: any) {
  try {
    inst.forceUpdate?.();
    setTimeout(() => {
      try {
        inst.ComputeLayout?.();
      } catch {
        /* ok */
      }
    }, 0);
  } catch {
    /* ok */
  }
}

function acharGrades(raiz: Element) {
  const g = sel("Grade.Container");
  if (!g) return;
  raiz.querySelectorAll(g).forEach((el) => {
    if ((el as any).__bctGrade) return;
    (el as any).__bctGrade = true;
    try {
      const inst = instanciaDaGrade(el);
      if (!inst) return;
      if (!remendar(Object.getPrototypeOf(inst))) return;
      instancias.add(inst);
      refazerGrade(inst);
    } catch {
      /* fica a grade do Steam */
    }
  });
}

/* ======================================================================== arte dos cards */
const RE_ID = [/\/assets\/(\d+)\//, /\/customimages\/(\d+)p\./, /\/apps\/(\d+)\//];
function idDaImagem(src: string): number | null {
  for (const r of RE_ID) {
    const m = r.exec(src);
    if (m) return Number(m[1]);
  }
  return null;
}

function esconderErro(this: HTMLImageElement) {
  this.style.display = "none";
  if (this.classList.contains("bct-cq-fundo")) this.parentElement?.remove(); // sem fundo: volta a capa do Steam
}

function arte(doc: Document, id: number): HTMLElement | null {
  const j = jogoPorId(id);
  if (!j || !j.hero) return null;
  const d = doc.createElement("div");
  d.className = "bct-cq";
  d.dataset.bctId = String(id);
  const f = doc.createElement("img");
  f.className = "bct-cq-fundo";
  f.onerror = esconderErro;
  f.src = j.hero;
  d.appendChild(f);
  if (j.logo) {
    const l = doc.createElement("img");
    l.className = "bct-cq-logo";
    l.onerror = esconderErro;
    l.src = j.logo;
    d.appendChild(l);
  }
  return d;
}

function nomeDe(id: number | null, fallback: string): string {
  if (id == null) return fallback;
  return jogoPorId(id)?.nome || fallback;
}

/** Selo "Update" do Nexo dentro da capa (some quando não há versão nova ou sem a nexo-ponte). */
function marcarSelo(doc: Document, alvo: HTMLElement, id: number | null) {
  const u = updateDe(id);
  let s = alvo.querySelector(":scope > .bct-up") as HTMLElement | null;
  if (!u) {
    s?.remove();
    return;
  }
  if (!s) {
    s = doc.createElement("div");
    s.className = "bct-up";
    alvo.appendChild(s);
  }
  if (s.textContent !== TEXTO_SELO) s.textContent = TEXTO_SELO;
}

/** Selo num card fora da Biblioteca: acha o appid pela imagem da capa. */
function seloFora(doc: Document, alvo: HTMLElement | null) {
  if (!alvo) return;
  const img = alvo.querySelector("img") as HTMLImageElement | null;
  const id = img ? idDaImagem(img.currentSrc || img.src) : null;
  if (id == null && !alvo.querySelector(":scope > .bct-up")) return;
  if (getComputedStyle(alvo).position === "static") alvo.style.position = "relative";
  marcarSelo(doc, alvo, id);
}

/** Card de jogo do Steam: arte quadrada dentro da capa + nome logo depois da caixa. */
function decorarCartao(doc: Document, caixa: HTMLElement, capaSel: string) {
  const capa = caixa.querySelector(capaSel) as HTMLElement | null;
  const img = capa?.querySelector("img") as HTMLImageElement | null;
  if (!capa || !img) return;
  const id = idDaImagem(img.currentSrc || img.src);
  marcarSelo(doc, capa, id);
  // Chave = jogo + arte atual: trocar a arte (ex.: SteamGridDB) muda a URL (?v=...) e o card é refeito na hora.
  const jj = id != null ? jogoPorId(id) : null;
  const chave = `${id}|${jj?.hero ?? ""}|${jj?.logo ?? ""}`;
  if (capa.dataset.bctId === chave && caixa.nextElementSibling?.classList.contains("bct-cq-nome")) return; // já feito
  capa.dataset.bctId = chave;
  capa.querySelector(":scope > .bct-cq")?.remove();
  if (id != null) {
    const a = arte(doc, id);
    if (a) capa.appendChild(a);
  }
  let nome = caixa.nextElementSibling as HTMLElement | null;
  if (!nome || !nome.classList.contains("bct-cq-nome")) {
    nome = doc.createElement("div");
    nome.className = "bct-cq-nome";
    caixa.after(nome);
  }
  const t = nomeDe(id, img.alt || "");
  if (nome.textContent !== t) nome.textContent = t;
}

/** Bloco do plugin Abas de Consoles: só a arte (o rótulo é dele). */
function decorarBloco(doc: Document, bloco: HTMLElement) {
  const img = bloco.querySelector(":scope > img") as HTMLImageElement | null;
  const id = img ? idDaImagem(img.currentSrc || img.src) : null;
  const jj = id != null ? jogoPorId(id) : null;
  const chave = `${id}|${jj?.hero ?? ""}|${jj?.logo ?? ""}`;
  if (bloco.dataset.bctId === chave) return;
  bloco.dataset.bctId = chave;
  bloco.querySelector(":scope > .bct-cq")?.remove();
  if (id == null) return;
  const a = arte(doc, id);
  if (a) img!.after(a);
}

function passar() {
  agendado = 0;
  const doc = docAtual;
  if (!doc || !layout) return;
  try {
    const rs = sel("Biblioteca.Raiz");
    const raiz = rs ? doc.querySelector(rs) : null;
    const caixa = sel("Cartao.Caixa");
    const capa = sel("Cartao.Capa");
    if (raiz) {
      acharGrades(raiz);
      if (caixa && capa) raiz.querySelectorAll(caixa).forEach((c) => decorarCartao(doc, c as HTMLElement, capa));
      raiz.querySelectorAll(".abasbc-bloco").forEach((b) => decorarBloco(doc, b as HTMLElement));
    }
    // Fora da Biblioteca (resultados da busca, coleções, "recentes" da Home do Steam...): só o selo "Update"
    // na capa, sem mexer no desenho do card (pedido de 10/12: a busca não mostrava o selo).
    if (caixa && capa)
      doc.querySelectorAll(caixa).forEach((c) => {
        if (raiz && raiz.contains(c)) return;
        seloFora(doc, (c as HTMLElement).querySelector(capa) as HTMLElement | null);
      });
    const midia = sel("Carrossel.Midia");
    if (midia) doc.querySelectorAll(midia).forEach((m) => seloFora(doc, m as HTMLElement));
  } catch {
    /* a biblioteca fica como o Steam desenhou */
  }
}

function agendar() {
  if (agendado || !docAtual) return;
  const w = docAtual.defaultView ?? window;
  agendado = w.requestAnimationFrame(passar);
}

/* ======================================================================== CSS */
function css(l: Layout): string {
  const caixa = sel("Cartao.Caixa"), capa = sel("Cartao.Capa"), brilho = sel("Cartao.Brilho"), raiz = sel("Biblioteca.Raiz");
  if (!caixa || !capa || !raiz) return "";
  const R = `html[data-bct-bib] ${raiz}`;
  const C = `${R} ${caixa}`;
  const raio = l === "ps5" ? 16 : l === "xbox" ? 4 : l === "prisma" ? 22 : 12;
  const base = `
${cssMenuSteam(l)}
${brilho ? `${R} ${brilho} { display: none !important; }` : ""}
${C} { height: auto !important; aspect-ratio: 1 / 1; overflow: visible !important; border: none !important; outline: none !important;
  animation: none !important; filter: none !important; box-shadow: 0 4px 10px rgba(0,0,0,.35) !important; border-radius: var(--bct-raio-u, ${raio}px);
  transition: transform .15s cubic-bezier(.2,.7,.2,1) !important; transform: none !important; }
${C}::after { content: none !important; animation: none !important; }
${C}::before { content: none !important; }
${C} ${capa} { position: absolute !important; inset: 0; padding-top: 0 !important; height: 100% !important; width: 100% !important;
  border-radius: var(--bct-raio-u, ${raio}px); overflow: hidden; background: #15171c; }
${C} ${capa} > img { width: 100% !important; height: 100% !important; object-fit: cover; object-position: 50% 20%; }
${C}.gpfocus, ${C}:focus { z-index: 12 !important; }
.bct-cq { position: absolute; inset: 0; z-index: 1; overflow: hidden; border-radius: inherit; pointer-events: none; }
.bct-cq::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 55%); }
.bct-cq-fundo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
.bct-cq-logo { position: absolute; z-index: 1; left: 50%; bottom: 9%; transform: translateX(-50%); max-width: 84%; max-height: 36%; object-fit: contain; }
${R} .bct-cq-nome { position: relative; pointer-events: none; margin-top: 8px; font-size: calc(14px * var(--bct-escala-texto, 1)); line-height: 1.25; text-align: left; overflow: hidden;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; word-break: break-word; transition: transform .15s; }

/* Blocos do plugin Abas de Consoles: quadrado em cima + rótulo embaixo */
${R} .abasbc-grade { grid-template-columns: repeat(8, minmax(0, 1fr)) !important; column-gap: 20px !important; row-gap: 14px !important; }
${R} .abasbc-bloco { aspect-ratio: auto !important; overflow: visible !important; display: block !important; box-sizing: content-box !important;
  height: 46px !important; min-height: 0 !important; max-height: none !important; padding: 100% 0 0 0 !important; width: 100% !important;
  background: transparent !important; border: none !important; outline: none !important; box-shadow: none !important; transform: none;
  transition: transform .15s cubic-bezier(.2,.7,.2,1) !important; }
${R} .abasbc-bloco::before { content: "" !important; display: block !important; position: absolute !important; left: 0 !important; top: 0 !important;
  right: auto !important; bottom: auto !important; width: 100% !important; height: auto !important; aspect-ratio: 1 / 1; padding: 0 !important; margin: 0 !important;
  border-radius: var(--bct-raio-u, ${raio}px); background: ${l === "switch" ? "var(--bct-superficie, #fff)" : l === "xbox" ? "#2a2d31" : l === "prisma" ? "rgba(255,255,255,.08)" : "rgba(40,46,64,.75)"};
  box-shadow: 0 4px 10px rgba(0,0,0,.3); opacity: 1 !important; transform: none !important; border: none !important; }
${R} .abasbc-bloco > img, ${R} .abasbc-bloco > .bct-cq { position: absolute !important; left: 0; top: 0; right: auto; bottom: auto; width: 100% !important;
  height: auto !important; aspect-ratio: 1 / 1; object-fit: cover; opacity: 1 !important; border-radius: var(--bct-raio-u, ${raio}px); }
${R} .abasbc-bloco .bct-cq-fundo { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; opacity: 1 !important; object-fit: cover; }
${R} .abasbc-bloco .bct-cq-logo { position: absolute !important; inset: auto auto 9% 50% !important; width: auto !important; height: auto !important;
  max-width: 84%; max-height: 36%; opacity: 1 !important; object-fit: contain; transform: translateX(-50%); }
${R} .abasbc-rotulo { position: absolute !important; left: 0 !important; right: 0 !important; bottom: 0 !important; top: auto !important;
  padding: 0 !important; background: none !important; text-align: left; }
${R} .abasbc-nome { font-size: calc(14px * var(--bct-escala-texto, 1)) !important; font-weight: 500 !important; white-space: nowrap !important; overflow: hidden; text-overflow: ellipsis; }
${R} .abasbc-qtd { font-size: calc(12px * var(--bct-escala-texto, 1)) !important; margin-top: 2px !important; }
${R} .abasbc-bloco.gpfocus, ${R} .abasbc-bloco:focus { outline: none !important; z-index: 2; }
${CSS_SELO}
`;
  // anel de foco em volta do QUADRADO (cards do Steam: ::after da caixa; blocos: ::after do bloco, do tamanho do quadrado)
  const anelBloco = `${R} .abasbc-bloco.gpfocus::after { content: ""; position: absolute; left: 0; top: 0; width: 100%; aspect-ratio: 1 / 1; pointer-events: none; z-index: 3;`;
  if (l === "ps5")
    return base + `
${C} { box-shadow: 0 6px 14px rgba(0,0,0,.45) !important; }
${C}.gpfocus { transform: scale(1.08) !important; box-shadow: 0 14px 28px rgba(0,0,0,.6) !important; }
${C}.gpfocus::after { content: "" !important; position: absolute; inset: -5px; border-radius: ${raio + 5}px; z-index: 3; pointer-events: none; background: none !important;
  opacity: 1 !important; border: 3px solid rgba(255,255,255,.96); box-shadow: 0 0 22px 2px rgba(255,255,255,.32); }
${R} .bct-cq-nome { color: rgba(255,255,255,.7); }
${C}.gpfocus + .bct-cq-nome { color: #fff; font-weight: 600; transform: translateY(5px); }
${R} .abasbc-bloco.gpfocus { transform: scale(1.06) !important; }
${anelBloco} margin: -5px; width: calc(100% + 10px); border-radius: ${raio + 5}px; border: 3px solid rgba(255,255,255,.96); box-sizing: border-box;
  box-shadow: 0 0 22px 2px rgba(255,255,255,.32); }
${R} .abasbc-nome { color: rgba(255,255,255,.85) !important; }
${R} .abasbc-qtd { color: rgba(255,255,255,.55) !important; }
`;
  if (l === "xbox")
    return base + `
${C}.gpfocus { transform: scale(1.06) !important; }
${C}.gpfocus::after { content: "" !important; position: absolute; inset: -5px; border-radius: calc(var(--bct-raio-u, ${raio}px) + 4px); z-index: 3; pointer-events: none; background: none !important;
  opacity: 1 !important; border: 4px solid var(--bct-foco, #4ec94e); box-shadow: 0 0 0 1px rgba(0,0,0,.55), 0 0 24px 3px var(--bct-foco, #4ec94e); }
${R} .bct-cq-nome { color: rgba(255,255,255,.6); font-size: calc(13px * var(--bct-escala-texto, 1)); }
${C}.gpfocus + .bct-cq-nome { color: #fff; font-weight: 600; transform: translateY(6px); }
${R} .abasbc-bloco.gpfocus { transform: scale(1.06) !important; }
${anelBloco} margin: -5px; width: calc(100% + 10px); border-radius: calc(var(--bct-raio-u, ${raio}px) + 4px); border: 4px solid var(--bct-foco, #4ec94e); box-sizing: border-box;
  box-shadow: 0 0 24px 3px var(--bct-foco, #4ec94e); }
${R} .abasbc-nome { color: rgba(255,255,255,.85) !important; font-size: calc(13px * var(--bct-escala-texto, 1)) !important; }
${R} .abasbc-qtd { color: rgba(255,255,255,.5) !important; }
`;
  if (l === "prisma")
    return base + `
${C} { box-shadow: 0 10px 26px rgba(0,0,0,.45), inset 0 0 0 1px rgba(255,255,255,.08) !important; }
${C} ${capa} { background: #1b1830; }
${C}.gpfocus { transform: scale(1.06) !important; box-shadow: 0 14px 30px rgba(0,0,0,.55) !important; }
${C}.gpfocus::after { content: "" !important; position: absolute; inset: -4px; border-radius: calc(var(--bct-raio-u, ${raio}px) + 4px); z-index: 3; pointer-events: none; background: none !important;
  opacity: 1 !important; border: 3px solid #fff; box-shadow: 0 0 28px rgba(255,120,200,.55); }
${R} .bct-cq-nome { display: none; }
${C}.gpfocus + .bct-cq-nome { display: block; position: absolute; left: 50%; top: calc(100% - 34px + 14px); transform: translateX(-50%); margin: 0; z-index: 14;
  width: max-content; max-width: 280px; padding: 6px 14px; border-radius: 999px; white-space: nowrap; text-overflow: ellipsis; -webkit-line-clamp: unset; overflow: hidden;
  color: #fff; font-size: calc(14px * var(--bct-escala-texto, 1)); font-weight: 700;
  background: linear-gradient(155deg, rgba(255,255,255,.18), rgba(255,255,255,.06)), rgba(30,26,60,.85);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 0 0 1px rgba(255,255,255,.12), 0 8px 20px rgba(0,0,0,.45); }
${R} .abasbc-bloco.gpfocus { transform: scale(1.06) !important; }
${anelBloco} margin: -4px; width: calc(100% + 8px); border-radius: calc(var(--bct-raio-u, ${raio}px) + 4px); border: 3px solid #fff; box-sizing: border-box;
  box-shadow: 0 0 28px rgba(255,120,200,.55); }
${R} .abasbc-nome { color: #fff !important; }
${R} .abasbc-qtd { color: rgba(255,255,255,.6) !important; }
`;
  // switch: sem nome embaixo; o focado ganha anel azul-degradê e o balão com o nome
  return base + `
${C} { box-shadow: 0 3px 8px rgba(0,0,0,.14) !important; }
${C} ${capa} { background: var(--bct-superficie, #fff); }
${C}.gpfocus { box-shadow: 0 8px 18px rgba(0,0,0,.22) !important; }
${C}.gpfocus::after { content: "" !important; position: absolute; inset: -8px; border-radius: ${raio + 8}px; z-index: 3; pointer-events: none; opacity: 1 !important;
  padding: 4px; background: linear-gradient(135deg, var(--bct-foco, #1e9bf0) 0%, #7fd3ff 35%, #9a8cff 70%, var(--bct-foco, #1e9bf0) 100%) !important;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  filter: drop-shadow(0 0 10px var(--bct-foco, #1e9bf0)); }
${R} .bct-cq-nome { display: none; }
${C}.gpfocus + .bct-cq-nome { display: block; position: absolute; left: 50%; top: calc(100% - 30px + 12px); transform: translateX(-50%); margin: 0; z-index: 14;
  width: max-content; max-width: 260px; padding: 5px 14px; border-radius: 8px; white-space: nowrap; text-overflow: ellipsis; -webkit-line-clamp: unset;
  background: var(--bct-superficie, #fff); color: var(--bct-texto, #2a2a2a); font-size: calc(14px * var(--bct-escala-texto, 1)); font-weight: 500; box-shadow: 0 3px 10px rgba(0,0,0,.18); overflow: visible; }
${C}.gpfocus + .bct-cq-nome::before { content: ""; position: absolute; left: 50%; top: -5px; width: 10px; height: 10px; background: inherit; transform: translateX(-50%) rotate(45deg); }
${anelBloco} margin: -8px; width: calc(100% + 16px); border-radius: ${raio + 8}px; padding: 4px; box-sizing: border-box;
  background: linear-gradient(135deg, var(--bct-foco, #1e9bf0) 0%, #7fd3ff 35%, #9a8cff 70%, var(--bct-foco, #1e9bf0) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
${R} .abasbc-nome { color: var(--bct-texto, #2a2a2a) !important; }
${R} .abasbc-qtd { color: var(--bct-texto-2, #777) !important; }
`;
}

const ID_CSS = "bct-bib-css";

function limpar(doc: Document) {
  doc.getElementById(ID_CSS)?.remove();
  doc.documentElement.removeAttribute("data-bct-bib");
  doc.querySelectorAll(".bct-cq, .bct-cq-nome, .bct-up").forEach((e) => e.remove());
  doc.querySelectorAll("[data-bct-id]").forEach((e) => delete (e as HTMLElement).dataset.bctId);
}

/** Liga (layout) ou desliga (null) a biblioteca com os cards do tema. Pode ser chamada várias vezes. */
export function ligarBiblioteca(novo: Layout | null): void {
  const doc = spDoc();
  const mudou = novo !== layout || doc !== docAtual;
  if (!mudou) {
    // classes que faltavam no boot podem ter aparecido: refaz o CSS se ele mudou
    try {
      if (doc && novo) {
        const st = doc.getElementById(ID_CSS);
        const t = css(novo);
        if (st && st.textContent !== t) st.textContent = t;
      }
    } catch {
      /* ok */
    }
    agendar();
    return;
  }
  if (docAtual && docAtual !== doc) {
    try {
      limpar(docAtual);
    } catch {
      /* janela antiga */
    }
  }
  obs?.disconnect();
  obs = null;
  layout = novo;
  docAtual = doc;
  if (!doc) return;
  try {
    limpar(doc);
    if (novo) {
      const st = doc.createElement("style");
      st.id = ID_CSS;
      st.textContent = css(novo);
      doc.head.appendChild(st);
      doc.documentElement.setAttribute("data-bct-bib", novo);
      obs = new MutationObserver(agendar);
      obs.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
      agendar();
    }
  } catch {
    /* fica a biblioteca do Steam */
  }
  // grades já montadas: recalcula com (ou sem) as nossas medidas
  instancias.forEach((i) => (i.m_elGrid?.current?.isConnected ? refazerGrade(i) : instancias.delete(i)));
}

export function desligarBiblioteca(): void {
  ligarBiblioteca(null);
}

/** Só para o teste local (previa/teste): o remendo da grade aplicado a uma classe falsa com as mesmas contas. */
export const _teste = { remendar, ligar: (l: Layout | null) => ligarBiblioteca(l) };
