// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Liga as telas próprias no Steam:
 *   /library/home          -> HomeConsole (patch: troca o conteúdo da rota)
 *   /library/app/:appid    -> JogoConsole (patch; "Opções do Steam" mostra a página original)
 *   Biblioteca: a do Steam, com o visual do tema por CSS (temas/*.css) e as abas dos plugins (0.5.0)
 * Ligado só com o tema ativo e "Arrumação da Home" = "Do tema". Desligar remove tudo e o Steam volta ao normal.
 * Enquanto uma tela nossa está montada, o <html> da Big Picture ganha data-bct-hp (esconde o cabeçalho
 * do Steam por cima dela; ver _base.css, Topo.Barra).
 */
import { routerHook } from "@decky/api";
import { findSP, useParams } from "@decky/ui";
import { createElement, ReactElement, ReactNode, useEffect, useMemo, useState } from "react";
import { lerContexto, lerTodos, paginaOriginal } from "./dados";
import { CSS_HOME } from "./estilo";
import { CSS_PAGINAS } from "./estilo-paginas";
import { HomeConsole } from "./Home";
import * as musica from "./musica";
import { desligarCarregando, ligarCarregando } from "./carregando";
import { atualizarSons } from "./sons";
import { ligarBiblioteca } from "./biblioteca";
import { CSS_SELO, desligarNexo, ligarNexo } from "./nexo";
import { CSS_ATUALIZAR } from "./Atualizar";
import { CSS_VERSOES } from "./Versoes";
import { CSS_EMULADORES } from "./Emuladores";
import { JogoConsole } from "./Paginas";
import { Contexto, Jogo, Layout } from "./tipos";

const ID_CSS = "bct-hp-css";

const LAYOUT: Record<string, Layout> = { nebulosa: "ps5", arena: "xbox", confete: "switch", prisma: "prisma" };

let layout: Layout | null = null;
let comMusica = true;
let patchHome: ReturnType<typeof routerHook.addPatch> | null = null;
let patchJogo: ReturnType<typeof routerHook.addPatch> | null = null;

// Troca de tema com a tela já aberta: as telas montadas assinam e redesenham com o layout novo
// (antes ficavam com o layout antigo até sair e voltar; parecia que o tema "não aplicava").
const assinantes = new Set<() => void>();
function useLayout(): Layout {
  const [, set] = useState(0);
  useEffect(() => {
    const f = () => set((n) => n + 1);
    assinantes.add(f);
    return () => void assinantes.delete(f);
  }, []);
  return layout ?? "ps5";
}

function docSP(): Document | null {
  try {
    return findSP()?.document ?? null;
  } catch {
    return null;
  }
}

function injetarCss(doc: Document) {
  if (doc.getElementById(ID_CSS)) return;
  const st = doc.createElement("style");
  st.id = ID_CSS;
  // Na Big Picture as telas cobrem a janela toda (na prévia ficam absolutas).
  st.textContent = CSS_HOME + CSS_PAGINAS + CSS_SELO + CSS_ATUALIZAR + CSS_VERSOES + CSS_EMULADORES + ".bct-hp,.bct-pg,.bct-pj{position:fixed}";
  doc.head.appendChild(st);
}

/** Marca o <html> enquanto uma tela nossa está na frente. */
/**
 * Marca o <html> enquanto uma tela nossa está na frente. Ao desmontar, só tira a marca se não sobrou
 * nenhuma tela nossa visível: a que sai pode desmontar DEPOIS da que entra (visto na BC 06/12), e ao
 * recarregar o plugin a cópia antiga desmonta por último.
 */
function useMarca(home = false): Contexto {
  const doc = docSP() ?? document;
  useEffect(() => {
    injetarCss(doc);
    doc.documentElement.setAttribute("data-bct-hp", "");
    if (!home) musica.parar();
    return () => {
      setTimeout(() => {
        const viva = [...doc.querySelectorAll(".bct-hp, .bct-pg, .bct-pj")].some((e) => e.getClientRects().length > 0);
        if (!viva) doc.documentElement.removeAttribute("data-bct-hp");
      }, 50);
    };
  }, []);
  return useMemo(() => lerContexto(doc), []);
}

function Home() {
  const ctx = useMarca(true);
  useEffect(() => {
    // Jogo aberto ou Big Picture escondida: a música para (volta quando o foco mudar de novo).
    musica.esquecer();
    const doc = docSP() ?? document;
    // O Steam pode manter a Home montada (escondida) em outras telas: a música só segue com ela visível.
    musica.vigiar(() => {
      const el = doc.querySelector(".bct-hp") as HTMLElement | null;
      return !!el && el.isConnected && el.getClientRects().length > 0 && doc.visibilityState !== "hidden";
    });
    const aoMudar = () => doc.visibilityState === "hidden" && musica.parar();
    doc.addEventListener("visibilitychange", aoMudar);
    return () => {
      doc.removeEventListener("visibilitychange", aoMudar);
      musica.parar();
    };
  }, []);
  const lay = useLayout();
  const aoFocar = (j: Jogo | null) => (comMusica ? musica.focar(j?.id ?? 0, j?.nome ?? "") : undefined);
  return createElement(HomeConsole, { key: lay, ctx, layout: lay, aoFocar });
}

function PaginaJogo({ original }: { original: ReactNode }) {
  const { appid } = useParams<{ appid: string }>();
  const id = Number(appid);
  if (paginaOriginal.has(id)) return createElement(Original, { id, original });
  return createElement(PaginaNossa, { id, original });
}

function Original({ id, original }: { id: number; original: ReactNode }) {
  useEffect(() => () => void paginaOriginal.delete(id), [id]);
  return original as ReactElement;
}

function PaginaNossa({ id, original }: { id: number; original: ReactNode }) {
  const ctx = useMarca();
  const lay = useLayout();
  const jogo = useMemo(() => ctx.jogos.find((j) => j.id === id) ?? lerTodos().find((j) => j.id === id) ?? null, [id]);
  if (!jogo) return original as ReactElement; // jogo que não achamos: fica a página do Steam
  return createElement(JogoConsole, { key: lay, ctx, jogo, layout: lay });
}

function ligar() {
  if (patchHome) return;
  patchHome = routerHook.addPatch("/library/home", (props) => {
    if (layout) props.children = createElement(Home);
    return props;
  });
  patchJogo = routerHook.addPatch("/library/app/:appid", (props) => {
    if (layout) {
      const original = props.children;
      props.children = createElement(PaginaJogo, { original });
    }
    return props;
  });
  // 0.5.0: a Biblioteca é a do Steam (com o tema por CSS e as abas dos plugins); a rota própria saiu.
}

export function desligarTelas(): void {
  layout = null;
  desligarCarregando();
  musica.parar();
  if (patchHome) routerHook.removePatch("/library/home", patchHome);
  if (patchJogo) routerHook.removePatch("/library/app/:appid", patchJogo);
  patchHome = patchJogo = null;
  const doc = docSP();
  doc?.getElementById(ID_CSS)?.remove();
  doc?.documentElement.removeAttribute("data-bct-hp");
}

/** Chamado a cada aplicação do tema. temaId = tema de onde vem o CSS (customizado usa a base). */
export function atualizarTelas(temaId: string | null, home: "tema" | "steam", musicaLigada: boolean, sons = true): void {
  // Sons de navegação valem também com as telas do Steam (são do tema, não da Home).
  atualizarSons(temaId, temaId ? LAYOUT[temaId] ?? null : null, sons);
  // Cards da Biblioteca do Steam no estilo do tema (0.5.1): valem com o tema ligado, mesmo com a Home do Steam.
  try {
    ligarBiblioteca(temaId ? LAYOUT[temaId] ?? null : null);
  } catch {
    /* fica a biblioteca do Steam */
  }
  // Selo "Update" do Nexo (opcional: só se o plugin nexo-ponte existir). Vale com o tema ligado.
  try {
    if (temaId && LAYOUT[temaId]) ligarNexo();
    else desligarNexo();
  } catch {
    /* sem selo */
  }
  const novo = temaId && home === "tema" ? LAYOUT[temaId] ?? null : null;
  comMusica = musicaLigada;
  if (!musicaLigada) musica.parar();
  if (!novo) return desligarTelas();
  const mudou = layout !== novo;
  layout = novo;
  ligar();
  ligarCarregando(novo);
  if (mudou) assinantes.forEach((f) => f());
}
