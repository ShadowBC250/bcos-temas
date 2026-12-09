// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Tela de carregamento ao abrir um jogo: fundo escuro, o card do jogo no centro e um anel girando em volta,
 * no estilo do tema. Some quando a janela do jogo ganha o foco (SteamClient.System.UI.RegisterForFocusChangeEvents:
 * focusedApp deixa de ser o steamwebhelper, appid 769), se o jogo fechar/der erro, ou depois de um tempo máximo.
 * Medido na BC 06/12 (Bomberman 64/RetroArch): GameActionEnd chega em 0,4 s (cedo demais); foco do jogo em 6,5 s.
 *
 * Gatilho: SteamClient.Apps.RegisterForGameActionStart (qualquer jeito de abrir: nossa Home, página do
 * Steam, atalho). Só fica registrado com as telas do console ligadas (rota.ts).
 * DOM puro (não React): sobrevive à troca de rota que o próprio Steam faz ao abrir o jogo.
 */
import { findSP } from "@decky/ui";
import { jogoPorId } from "./dados";
import { Jogo, Layout } from "./tipos";

declare const SteamClient: any;

const ID = "bct-carregando";
const MAX_MS = 90_000; // nunca fica presa mais que isso
const STEAM = 769; // appid do próprio steamwebhelper no foco

let regs: { unregister?: () => void }[] = [];
let layoutAtual: Layout = "ps5";
let timers: ReturnType<typeof setTimeout>[] = [];
let aberta: { id: number; desde: number } | null = null;
let pararVis: (() => void) | null = null;

function docSP(): Document {
  try {
    return findSP()?.document ?? document;
  } catch {
    return document;
  }
}

/** gameid de 64 bits (atalho) -> appid de 32 bits. */
function paraAppid(x: unknown): number {
  const s = String(x ?? "");
  if (!/^\d+$/.test(s)) return 0;
  try {
    const b = BigInt(s);
    return b > 0xffffffffn ? Number(b >> 32n) : Number(b);
  } catch {
    return 0;
  }
}

const CSS = `
#${ID}{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;
  justify-content:center;background:#000;opacity:0;transition:opacity .35s ease;pointer-events:auto;
  font-family:var(--bct-fonte,inherit)}
#${ID}.bct-on{opacity:1}
#${ID} .bct-cg-luz{position:absolute;width:70vh;height:70vh;border-radius:50%;filter:blur(9vh);opacity:.35;
  background:var(--bct-cg-cor);animation:bct-cg-respira 2.6s ease-in-out infinite}
#${ID} .bct-cg-anel{position:relative;width:var(--bct-cg-lado);height:var(--bct-cg-lado);padding:.7vh;
  border-radius:var(--bct-cg-raio);overflow:hidden;isolation:isolate}
#${ID} .bct-cg-anel::before{content:"";position:absolute;inset:-50%;z-index:-1;
  background:conic-gradient(from 0deg,transparent 0 55%,var(--bct-cg-cor) 80%,#fff 92%,transparent 100%);
  animation:bct-cg-gira 1.4s linear infinite}
#${ID} .bct-cg-card{position:relative;width:100%;height:100%;border-radius:calc(var(--bct-cg-raio) - .4vh);
  overflow:hidden;background:#15171c;box-shadow:0 0 0 .15vh rgba(255,255,255,.08)}
#${ID} .bct-cg-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#${ID} .bct-cg-card img.bct-cg-logo{inset:auto 8% 9% 8%;width:84%;height:38%;object-fit:contain;
  filter:drop-shadow(0 .4vh 1vh rgba(0,0,0,.7))}
#${ID} .bct-cg-card .bct-cg-nome{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  padding:2vh;text-align:center;color:rgba(255,255,255,.8);font-size:3vh;font-weight:600}
#${ID} .bct-cg-titulo{margin-top:4.5vh;color:#fff;font-size:3vh;font-weight:600;max-width:70vw;text-align:center;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#${ID} .bct-cg-sub{margin-top:1.2vh;color:rgba(255,255,255,.55);font-size:2vh;letter-spacing:.08em}
#${ID} .bct-cg-pontos::after{content:"";animation:bct-cg-pontos 1.5s steps(4) infinite}
@keyframes bct-cg-gira{to{transform:rotate(360deg)}}
@keyframes bct-cg-respira{0%,100%{transform:scale(.9);opacity:.25}50%{transform:scale(1.05);opacity:.45}}
@keyframes bct-cg-pontos{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}
#${ID}[data-l="ps5"]{--bct-cg-lado:36vh;--bct-cg-raio:2.2vh;--bct-cg-cor:var(--bct-destaque,#2f6fe4)}
#${ID}[data-l="xbox"]{--bct-cg-lado:36vh;--bct-cg-raio:.8vh;--bct-cg-cor:var(--bct-destaque,#2a9c3c)}
#${ID}[data-l="switch"]{--bct-cg-lado:38vh;--bct-cg-raio:3vh;--bct-cg-cor:var(--bct-destaque,#e60012)}
#${ID}[data-l="switch"] .bct-cg-anel::before{background:conic-gradient(from 0deg,transparent 0 50%,#00c3e3 70%,#ff4554 88%,transparent 100%)}
#${ID}[data-l="prisma"]{--bct-cg-lado:36vh;--bct-cg-raio:4.3vh;--bct-cg-cor:#6b5bff;background:radial-gradient(40% 50% at 50% 46%,rgba(107,91,255,.35),transparent 70%),radial-gradient(60% 60% at 0% 100%,rgba(255,60,140,.3),transparent 70%),#0d0b1f}
#${ID}[data-l="prisma"] .bct-cg-anel::before{background:conic-gradient(from 0deg,transparent 0 40%,#ff4f9a 60%,#6b5bff 78%,#2fd3ff 92%,transparent 100%)}
`;

function el(doc: Document, tag: string, cls?: string, txt?: string): HTMLElement {
  const e = doc.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
}

function img(doc: Document, src: string, cls = ""): HTMLImageElement {
  const i = doc.createElement("img");
  i.src = src;
  if (cls) i.className = cls;
  i.onerror = () => i.remove();
  return i;
}

function montarCard(doc: Document, j: Jogo): HTMLElement {
  const card = el(doc, "div", "bct-cg-card");
  card.appendChild(el(doc, "div", "bct-cg-nome", j.nome)); // fica atrás: aparece se a arte falhar
  if (j.hero && j.logo) {
    card.appendChild(img(doc, j.hero));
    card.appendChild(img(doc, j.logo, "bct-cg-logo"));
  } else if (j.capa) {
    const c = img(doc, j.capa);
    c.style.objectPosition = "50% 20%";
    card.appendChild(c);
  }
  return card;
}

function limparTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}

export function fechar(): void {
  limparTimers();
  pararVis?.();
  pararVis = null;
  aberta = null;
  const doc = docSP();
  const t = doc.getElementById(ID);
  if (!t) return;
  t.classList.remove("bct-on");
  setTimeout(() => t.remove(), 400);
}

export function mostrar(j: Jogo): void {
  if (aberta && aberta.id === j.id && Date.now() - aberta.desde < MAX_MS) return;
  const doc = docSP();
  doc.getElementById(ID)?.remove();
  limparTimers();
  if (!doc.getElementById(ID + "-css")) {
    const st = doc.createElement("style");
    st.id = ID + "-css";
    st.textContent = CSS;
    doc.head.appendChild(st);
  }
  const t = el(doc, "div");
  t.id = ID;
  t.dataset.l = layoutAtual;
  t.appendChild(el(doc, "div", "bct-cg-luz"));
  const anel = el(doc, "div", "bct-cg-anel");
  anel.appendChild(montarCard(doc, j));
  t.appendChild(anel);
  t.appendChild(el(doc, "div", "bct-cg-titulo", j.nome));
  t.appendChild(el(doc, "div", "bct-cg-sub bct-cg-pontos", "Carregando"));
  t.addEventListener("click", fechar);
  doc.body.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("bct-on")));
  aberta = { id: j.id, desde: Date.now() };
  timers.push(setTimeout(fechar, MAX_MS));
  // O jogo tomou a tela: a Big Picture fica escondida.
  const aoMudar = () => doc.visibilityState === "hidden" && fechar();
  doc.addEventListener("visibilitychange", aoMudar);
  pararVis?.();
  pararVis = () => doc.removeEventListener("visibilitychange", aoMudar);
}

/** Para a prévia local. */
export function definirLayout(l: Layout): void {
  layoutAtual = l;
}

export function ligarCarregando(l: Layout): void {
  layoutAtual = l;
  if (regs.length) return;
  try {
    const A = SteamClient.Apps;
    regs.push(A.RegisterForGameActionStart((_acao: number, appid: string, tipo: string) => {
      if (tipo && tipo !== "LaunchApp") return;
      const j = jogoPorId(paraAppid(appid));
      if (j) mostrar(j);
    }));
    regs.push(A.RegisterForGameActionShowError(() => fechar()));
  } catch {
    /* API mudou: fica sem a tela de carregamento */
  }
  try {
    // A janela do jogo assumiu a tela: fecha logo depois (a transição fica por baixo do jogo).
    regs.push(SteamClient.System.UI.RegisterForFocusChangeEvents((n: any) => {
      const foco = Number(n?.focusedApp?.appid ?? STEAM);
      if (aberta && foco && foco !== STEAM) timers.push(setTimeout(fechar, 400));
    }));
  } catch {
    /* sem o evento de foco: fica o tempo máximo e o fim do jogo */
  }
  try {
    regs.push(SteamClient.GameSessions.RegisterForAppLifetimeNotifications((n: any) => {
      // O jogo fechou (ou caiu) antes de a tela sumir.
      if (aberta && n && n.bRunning === false) fechar();
    }));
  } catch {
    /* ok */
  }
}

export function desligarCarregando(): void {
  regs.forEach((r) => {
    try {
      r?.unregister?.();
    } catch {
      /* ok */
    }
  });
  regs = [];
  fechar();
  docSP().getElementById(ID + "-css")?.remove();
}
