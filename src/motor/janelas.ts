// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Referências das janelas da UI do Steam (Big Picture, Menu principal, Acesso rápido) a partir do
 * SharedJSContext, e aviso quando uma janela é (re)criada. Sem varredura periódica (PRD RD-08).
 *
 * Fonte principal: o gerenciador de popups do Steam (g_PopupManager), que conhece todas as janelas
 * por nome ("SP Desktop_uid0"/"Steam Big Picture Mode", "MainMenu_uid2", "QuickAccess_uid2") e avisa
 * quando cria uma. Plano B para a Big Picture: findSP() do @decky/ui. Confirmado no spike (DECISOES.md).
 */
import { findSP } from "@decky/ui";
import { Janela } from "./tipos";

export type RefJanela = { janela: Janela; nome: string; doc: Document };

declare const g_PopupManager: any;

export function classificar(nome: string): Janela | null {
  if (/QuickAccess/i.test(nome)) return "qam";
  if (/MainMenu/i.test(nome)) return "menu";
  if (/^SP |Big ?Picture/i.test(nome)) return "sp";
  return null;
}

function popups(): { nome: string; win: Window }[] {
  const out: { nome: string; win: Window }[] = [];
  try {
    const mapa: Map<string, any> | undefined = g_PopupManager?.m_mapPopups;
    mapa?.forEach((p, nome) => {
      const win: Window | undefined = p?.m_popup ?? p?.window;
      if (win?.document) out.push({ nome: String(p?.m_strName ?? nome), win });
    });
  } catch {
    /* gerenciador mudou: cai para o plano B */
  }
  return out;
}

/**
 * MainMenu e QuickAccess não ficam no g_PopupManager (spike 06/12/2026): são achadas pelas fontes de entrada
 * do gerenciador de navegação por controle, que guardam a janela de destino de cada uma.
 */
declare const SteamUIStore: any;
function janelasDaNavegacao(): { nome: string; win: Window }[] {
  const out: { nome: string; win: Window }[] = [];
  try {
    const fontes: any[] = SteamUIStore?.WindowStore?.m_Parent?.m_GamepadNavigationManager?.m_rgGamepadInputSources ?? [];
    for (const f of fontes) {
      const win: Window | undefined = f?.m_targetWindow;
      if (win?.document) out.push({ nome: String(win.document.title ?? ""), win });
    }
  } catch {
    /* estrutura mudou: fica só com o que o g_PopupManager conhece */
  }
  return out;
}

export function listarJanelas(): RefJanela[] {
  const vistos = new Set<Document>();
  const out: RefJanela[] = [];
  for (const { nome, win } of [...popups(), ...janelasDaNavegacao()]) {
    const j = classificar(nome);
    if (j && !vistos.has(win.document)) {
      vistos.add(win.document);
      out.push({ janela: j, nome, doc: win.document });
    }
  }
  if (!out.some((r) => r.janela === "sp")) {
    try {
      const sp = findSP();
      if (sp?.document && !vistos.has(sp.document)) out.push({ janela: "sp", nome: "findSP", doc: sp.document });
    } catch {
      /* sem Big Picture */
    }
  }
  return out;
}

/** Chama `cb` quando o Steam cria uma janela. Devolve a função que desliga o aviso. */
export function aoCriarJanela(cb: () => void): () => void {
  let ativo = true;
  const handler = () => {
    if (ativo) setTimeout(cb, 250); // deixa a janela montar o <head>
  };
  try {
    if (typeof g_PopupManager?.AddPopupCreatedCallback === "function") {
      const r = g_PopupManager.AddPopupCreatedCallback(handler);
      return () => {
        ativo = false;
        try {
          r?.Unregister?.();
        } catch {
          /* ok */
        }
      };
    }
  } catch {
    /* sem evento: quem chama reaplica ao abrir o painel */
  }
  return () => {
    ativo = false;
  };
}
