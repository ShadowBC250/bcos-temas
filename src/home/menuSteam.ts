// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Menu de contexto ORIGINAL do jogo no Steam (o mesmo do botão Opções na Biblioteca do Steam).
 * Outros plugins acrescentam itens nele (SteamGridDB "Alterar Arte do Jogo...", HLTB etc.); como as telas do tema
 * substituem as do Steam, esses itens sumiam. Abrir o menu do próprio Steam mantém tudo que os plugins puseram lá.
 * Mesma busca que o SteamGridDB usa. Qualquer falha = false (o chamador segue com o painel do tema).
 */
import { findModuleByExport, showContextMenu } from "@decky/ui";

let comp: any = undefined;

function componente(): any {
  if (comp !== undefined) return comp;
  try {
    const m: any = findModuleByExport((e: any) => e?.toString && e.toString().includes("().LibraryContextMenu"));
    comp = (m && Object.values(m).find((v: any) => typeof v === "function" && String(v).includes("navigator:"))) || null;
  } catch {
    comp = null;
  }
  return comp;
}

export function temMenuSteam(): boolean {
  return !!componente();
}

/* Itens que o menu do tema já tem (aparecem repetidos no menu do Steam): somem quando o menu é aberto por
 * "Mais opções". Fica o que os plugins acrescentam (ex.: "Alterar Arte do Jogo...") e o "Gerenciar" do Steam. */
const REPETIDOS = [
  /^adicionar aos favoritos$/i, /^remover dos favoritos$/i, /^add to favorites$/i, /^remove from favorites$/i,
  /^adicionar a$/i, /^remover de$/i, /^add to$/i, /^remove from$/i,
  /^propriedades/i, /^properties/i,
];

/** Abre o menu do Steam para este jogo (desenhado com o visual do tema). false = não deu. */
export function abrirMenuSteam(appid: number, doc?: Document | null): boolean {
  try {
    const C = componente();
    const ov = (window as any).appStore?.GetAppOverviewByAppID?.(appid);
    const R = (window as any).SP_REACT;
    if (!C || !ov || !R) return false;
    showContextMenu(R.createElement(C, { overview: ov }));
    if (doc) limparRepetidos(doc);
    return true;
  } catch {
    return false;
  }
}

/** Esconde os itens repetidos assim que o menu aparece (e de novo se o Steam o redesenhar). */
function limparRepetidos(doc: Document) {
  const passar = () => {
    const menu = doc.querySelector(".BasicUIContextMenu");
    if (!menu) return false;
    menu.classList.add("bct-cm-mais");
    const itens = [...menu.querySelectorAll(".contextMenuItem")] as HTMLElement[];
    itens.forEach((el) => {
      const t = el.innerText?.trim() ?? "";
      if (REPETIDOS.some((r) => r.test(t))) el.style.display = "none";
    });
    // sem os itens escondidos, sobram separadores colados (ou no começo/fim): mostra só um entre dois grupos
    let antesVisivel = false;
    let sep: HTMLElement | null = null;
    [...(menu.querySelector(":scope > .Panel > .Panel")?.children ?? [])].forEach((c) => {
      const el = c as HTMLElement;
      if (el.classList.contains("contextMenuItem")) {
        if (el.style.display === "none") return;
        if (sep) sep.style.display = "";
        sep = null;
        antesVisivel = true;
      } else if (!el.innerText.trim()) {
        el.style.display = "none";
        if (antesVisivel && !sep) sep = el;
      }
    });
    // o Steam põe o foco no 1º item, que pode ter sido escondido: passa para o 1º visível
    const visiveis = itens.filter((el) => el.style.display !== "none");
    if (visiveis.length && !visiveis.some((el) => el.classList.contains("gpfocus"))) visiveis[0].focus();
    return itens.length > 0;
  };
  let n = 0;
  const t = setInterval(() => {
    n++;
    if ((passar() && n > 6) || n > 40) clearInterval(t);
  }, 50);
}

/** Visual do tema no menu de contexto do Steam (qualquer menu desses, não só o "Mais opções"). */
export function cssMenuSteam(l: string): string {
  // .BasicUIContextMenu ocupa a tela toda (título + caixa); a caixa visível é o .Panel filho direto.
  const M = "html[data-bct] .BasicUIContextMenu";
  const P = `${M} > .Panel`;
  const I = `${M} .contextMenuItem`;
  const base = `
${M} { font-family: var(--bct-fonte, inherit) !important; }
${P}, ${P} > .Panel { color: var(--bct-texto, #fff) !important; overflow: hidden; height: auto !important; min-height: 0 !important; }
${P} > .Panel { padding: 0 !important; gap: 2px !important; }
${I} { margin: 0 !important; }
${P} > .Panel > div:not(.contextMenuItem):empty { height: 1px !important; min-height: 1px !important; margin: 6px 10px !important; border: none !important; background: currentColor !important; opacity: .18; }
${I} { color: inherit !important; background: transparent !important; font-size: calc(20px * var(--bct-escala-texto, 1)) !important; }
`;
  if (l === "ps5") return base + `
${P} { background: rgba(28,34,52,.97) !important; border-radius: 18px !important; padding: 10px !important; box-shadow: 0 14px 40px rgba(0,0,0,.55) !important; }
${I} { border-radius: 12px !important; }
${I}.gpfocus { background: var(--bct-foco, #fff) !important; color: #0a0e1a !important; }`;
  if (l === "xbox") return base + `
${P} { background: #1d1f22 !important; border-radius: 6px !important; padding: 8px !important; box-shadow: 0 10px 34px rgba(0,0,0,.6) !important; }
${I} { border-radius: 4px !important; border: 3px solid transparent !important; }
${I}.gpfocus { border-color: var(--bct-foco, #4ec94e) !important; background: rgba(255,255,255,.08) !important; }`;
  if (l === "switch") return base + `
${P} { background: var(--bct-superficie, #fff) !important; color: var(--bct-texto, #2a2a2a) !important; border-radius: 20px !important; padding: 10px !important; box-shadow: 0 10px 30px rgba(0,0,0,.25) !important; }
${I} { border-radius: 14px !important; }
${I}.gpfocus { box-shadow: 0 0 0 4px var(--bct-foco, #1e9bf0) !important; }`;
  return base + `
${P} { background: linear-gradient(155deg, rgba(255,255,255,.16), rgba(255,255,255,.05) 60%), rgba(30,26,60,.95) !important; border-radius: 26px !important; padding: 12px !important;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 0 0 1px rgba(255,255,255,.1), 0 18px 50px rgba(0,0,0,.55) !important; }
${I} { border-radius: 18px !important; }
${I}.gpfocus { background: var(--bct-foco, #fff) !important; color: #17122c !important; box-shadow: 0 0 22px rgba(255,120,200,.45) !important; }`;
}
