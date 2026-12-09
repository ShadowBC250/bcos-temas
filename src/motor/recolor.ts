// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Recolor "no lugar": a paleta do Steam está fixa (sem variáveis) em ~25 mil regras do sp.css/library.css.
 * Em vez de sobrescrever componente por componente (centenas de regras novas, como os temas do CSS Loader),
 * o tema troca, uma vez por janela, os VALORES de cor dessas regras por var(--bct-*). Resultado: o mesmo
 * número de regras do Steam puro (zero seletor novo) e os ajustes finos mudam só as variáveis.
 * Os valores originais ficam guardados e Desligar devolve tudo exatamente como era.
 *
 * Paleta do Steam medida na BC (06/12/2026, sp.css 19.710 regras): fundos #0e141b, #23262e, #3d4450;
 * azul #1a9fff/#1e90ff; textos #dcdee0/#dfe3e6, #b8bcbf, #8b929a, #67707b, branco.
 */

type Troca = [CSSStyleDeclaration, string, string, string]; // estilo, propriedade, valor original, prioridade
type Doc = Document & { __bctRecolor?: { chave: string; trocas: Troca[] } };

const FUNDO: Record<string, string> = {
  "14, 20, 27": "--bct-fundo",
  "35, 38, 46": "--bct-superficie",
  "61, 68, 80": "--bct-superficie-2",
  "26, 159, 255": "--bct-destaque",
  "30, 144, 255": "--bct-destaque",
};
const TEXTO: Record<string, string> = {
  "220, 222, 223": "--bct-texto",
  "223, 227, 230": "--bct-texto",
  "184, 188, 191": "--bct-texto-2",
  "139, 146, 154": "--bct-texto-2",
  "103, 112, 123": "--bct-texto-3",
  "26, 159, 255": "--bct-destaque",
};
const BRANCO = "255, 255, 255";

const PROPS_FUNDO = ["background-color", "background-image", "border-top-color", "border-bottom-color",
  "border-left-color", "border-right-color", "outline-color"];
const PROPS_TEXTO = ["color", "fill"];
const COR = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/g;

function trocar(valor: string, mapa: Record<string, string>): string {
  return valor.replace(COR, (orig, r, g, b, a) => {
    const v = mapa[`${r}, ${g}, ${b}`];
    if (!v) return orig;
    if (a === undefined || a === "1") return `var(${v})`;
    return `color-mix(in srgb, var(${v}) ${Math.round(parseFloat(a) * 100)}%, transparent)`;
  });
}

function folhasDoSteam(doc: Document): CSSStyleSheet[] {
  const out: CSSStyleSheet[] = [];
  for (const ss of Array.from(doc.styleSheets)) {
    if (ss.href && /steamloopback\.host\/css\//.test(ss.href)) out.push(ss as CSSStyleSheet);
  }
  return out;
}

/** Aplica a recoloração nesta janela. `claro` também troca o texto branco (tema claro). Idempotente. */
export function aplicarRecolor(doc: Document, claro: boolean): number {
  const d = doc as Doc;
  const chave = claro ? "claro" : "escuro";
  if (d.__bctRecolor?.chave === chave) return d.__bctRecolor.trocas.length;
  removerRecolor(doc);
  const texto = claro ? { ...TEXTO, [BRANCO]: "--bct-texto" } : TEXTO;
  const trocas: Troca[] = [];
  const visitar = (regras: CSSRuleList) => {
    for (const r of Array.from(regras)) {
      const st = (r as CSSStyleRule).style;
      if (!st) {
        const filhas = (r as CSSGroupingRule).cssRules;
        if (filhas) visitar(filhas);
        continue;
      }
      if (st.cssText.indexOf("rgb") < 0) continue; // a maioria das regras não tem cor: 1 leitura e pronto
      for (const [props, mapa] of [[PROPS_FUNDO, FUNDO], [PROPS_TEXTO, texto]] as const) {
        for (const p of props) {
          const v = st.getPropertyValue(p);
          if (!v || v.indexOf("rgb") < 0) continue;
          const novo = trocar(v, mapa);
          if (novo === v) continue;
          const prio = st.getPropertyPriority(p);
          trocas.push([st, p, v, prio]);
          st.setProperty(p, novo, prio);
        }
      }
    }
  };
  for (const ss of folhasDoSteam(doc)) {
    try {
      visitar(ss.cssRules);
    } catch {
      /* folha inacessível: fica com a cor do Steam */
    }
  }
  d.__bctRecolor = { chave, trocas };
  return trocas.length;
}

/** Devolve todos os valores originais. */
export function removerRecolor(doc: Document): void {
  const d = doc as Doc;
  const atual = d.__bctRecolor;
  if (!atual) return;
  for (let i = atual.trocas.length - 1; i >= 0; i--) {
    const [st, p, v, prio] = atual.trocas[i];
    try {
      st.setProperty(p, v, prio);
    } catch {
      /* regra sumiu junto com a folha */
    }
  }
  d.__bctRecolor = undefined;
}
