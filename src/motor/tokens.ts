// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Tema + ajustes finos -> variáveis CSS (:root) e atributos do <html>.
 * Nenhum ajuste gera CSS estrutural novo: só troca ~1 KB de variáveis ou um atributo (PLANO §1.2/§1.3).
 */
import { TEMAS } from "../gerado/temas";
import { FONTES } from "./fontes";
import { AJUSTES_PADRAO, Ajustes, Config, TemaCompilado } from "./tipos";

export const RAIO_CAPAS: Record<string, string> = { retas: "0px", suaves: "6px", redondas: "16px" };

export type Visual = {
  temaId: string; // tema de onde vem o CSS estrutural
  vars: Record<string, string>;
  attrs: Record<string, string>;
  fonte: string; // id em FONTES
  claro: boolean; // variante clara: o recolor também troca o texto branco
};

export function temaBase(cfg: Config): { id: string; tema: TemaCompilado } | null {
  const id = cfg.tema === "customizado" ? cfg.customizado.base : cfg.tema;
  const tema = TEMAS[id];
  return tema ? { id, tema } : null;
}

export function ajustesDe(cfg: Config): Ajustes {
  return { ...AJUSTES_PADRAO, ...(cfg.ajustes[cfg.tema] ?? {}) };
}

export function calcularVisual(cfg: Config): Visual | null {
  const base = temaBase(cfg);
  if (!base) return null;
  const { meta } = base.tema;
  const custom = cfg.tema === "customizado";
  const variante = (custom ? cfg.customizado.variante : cfg.variante) ?? meta.variante_padrao ?? null;
  const vars: Record<string, string> = { ...meta.vars, ...(variante && meta.variantes?.[variante]) };
  if (custom) {
    if (cfg.customizado.fundo) vars["--bct-fundo"] = cfg.customizado.fundo;
    if (cfg.customizado.superficie) vars["--bct-superficie"] = cfg.customizado.superficie;
  }
  const aj = ajustesDe(cfg);
  // Cor de destaque escolhida: vale também para o foco (contornos/anéis das telas próprias usam --bct-foco)
  if (aj.destaque) {
    vars["--bct-destaque"] = aj.destaque;
    vars["--bct-foco"] = aj.destaque;
  }
  vars["--bct-escala-texto"] = String(aj.texto);
  if (aj.capas !== "tema") {
    vars["--bct-raio-capa"] = RAIO_CAPAS[aj.capas];
    vars["--bct-raio-u"] = RAIO_CAPAS[aj.capas]; // só existe quando o usuário escolheu (telas próprias usam com fallback)
  }
  const fonte = aj.fonte ?? meta.fonte;
  vars["--bct-fonte"] = FONTES[fonte]?.familia ?? "inherit";
  return {
    temaId: base.id,
    vars,
    attrs: {
      "data-bct": base.id, "data-bct-fx": aj.efeitos, "data-bct-home": aj.home,
      "data-bct-variante": variante ?? "", "data-bct-fonte": fonte, "data-bct-capas": aj.capas,
    },
    fonte,
    claro: variante === "claro",
  };
}

export function cssVars(v: Visual): string {
  const corpo = Object.entries(v.vars).map(([k, val]) => `${k}:${val}`).join(";");
  return `:root{${corpo}}`;
}
