// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Dois <style> por janela (PLANO §1.2):
 *   #bct-base  CSS estrutural do tema, já resolvido e filtrado por janela (muda só ao trocar de tema)
 *   #bct-vars  :root com as variáveis (~1 KB; muda a cada ajuste fino)
 * mais atributos data-bct-* no <html>. Desligar = sheet.disabled (imediato) e depois remover.
 */
import { TEMAS } from "../gerado/temas";
import { aplicarFonte } from "./fontes";
import { aplicarRecolor, removerRecolor } from "./recolor";
import { resolverSeletor } from "./seletores";
import { cssVars, Visual } from "./tokens";
import { Janela } from "./tipos";

const ID_BASE = "bct-base";
const ID_VARS = "bct-vars";
const ATTRS = ["data-bct", "data-bct-fx", "data-bct-home", "data-bct-variante", "data-bct-fonte", "data-bct-capas"];

export type Relatorio = { regras: Record<Janela, number>; descartadas: number; faltando: string[] };

const cacheBase = new Map<string, { css: string; regras: number; descartadas: number; faltando: string[] }>();

export function montarBase(temaId: string, janela: Janela) {
  const chave = `${temaId}/${janela}`;
  const c = cacheBase.get(chave);
  if (c) return c;
  const faltando = new Set<string>();
  const partes: string[] = [];
  let descartadas = 0;
  for (const [janelas, seletor, corpo] of TEMAS[temaId]?.regras ?? []) {
    if (!janelas.includes(janela)) continue;
    const s = resolverSeletor(seletor, faltando);
    if (s === null) {
      descartadas++;
      continue;
    }
    partes.push(`${s}{${corpo}}`);
  }
  const r = { css: partes.join("\n"), regras: partes.length, descartadas, faltando: [...faltando] };
  cacheBase.set(chave, r);
  return r;
}

export function limparCacheBase(): void {
  cacheBase.clear();
}

function estilo(doc: Document, id: string): HTMLStyleElement {
  let s = doc.getElementById(id) as HTMLStyleElement | null;
  if (!s) {
    s = doc.createElement("style");
    s.id = id;
    doc.head.appendChild(s);
  }
  return s;
}

/** Aplica (ou reaplica) o visual numa janela. Só reescreve o que mudou. */
export function aplicar(doc: Document, janela: Janela, v: Visual): ReturnType<typeof montarBase> {
  const base = montarBase(v.temaId, janela);
  const sb = estilo(doc, ID_BASE);
  if (sb.dataset.tema !== v.temaId || sb.textContent !== base.css) {
    sb.textContent = base.css;
    sb.dataset.tema = v.temaId;
  }
  const sv = estilo(doc, ID_VARS);
  const vars = cssVars(v);
  if (sv.textContent !== vars) sv.textContent = vars;
  for (const s of [sb, sv]) if (s.sheet) s.sheet.disabled = false;
  aplicarRecolor(doc, v.claro);
  const html = doc.documentElement;
  for (const [k, val] of Object.entries(v.attrs)) if (html.getAttribute(k) !== val) html.setAttribute(k, val);
  aplicarFonte(doc, v.fonte);
  return base;
}

/** Só as variáveis/atributos (ajuste fino). */
export function aplicarVars(doc: Document, v: Visual): void {
  const sv = estilo(doc, ID_VARS);
  const vars = cssVars(v);
  if (sv.textContent !== vars) sv.textContent = vars;
  const html = doc.documentElement;
  for (const [k, val] of Object.entries(v.attrs)) if (html.getAttribute(k) !== val) html.setAttribute(k, val);
  aplicarFonte(doc, v.fonte);
  aplicarRecolor(doc, v.claro);
}

export function remover(doc: Document): void {
  for (const id of [ID_BASE, ID_VARS]) {
    const s = doc.getElementById(id) as HTMLStyleElement | null;
    if (!s) continue;
    if (s.sheet) s.sheet.disabled = true;
    s.remove();
  }
  for (const a of ATTRS) doc.documentElement.removeAttribute(a);
  aplicarFonte(doc, null);
  removerRecolor(doc);
}

/** Quantos <style> de temas de outros plugins (CSS Loader usa id UUID) estão ativos. */
export function estilosDeTerceiros(doc: Document): number {
  let n = 0;
  doc.querySelectorAll("style").forEach((e) => {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-/.test(e.id) && !(e as HTMLStyleElement).sheet?.disabled) n++;
  });
  return n;
}
