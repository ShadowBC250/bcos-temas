// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Menu lateral do Steam (janela própria, ~240 px): o CSS do tema desenha o topo com o perfil em
 * .Menu::before (temas/_base.css); aqui só passamos o nome e o avatar como variáveis no <html> da janela.
 */
import { resolverNome } from "../motor/seletores";
import { avatarDoCabecalho, nomeDoUsuario } from "./dados";

/* Cor de cada ícone do menu (ordem do Steam: Início, Biblioteca, Loja, Amigos, Mídias, Downloads, Configurações,
 * Energia), a mesma da barra de botões da Home do Confete. Só o confete.css usa --bct-ic. */
const CORES_IC = ["#1e9bf0", "#e60012", "#e83f3f", "#f39800", "#2f6fd6", "#1fa9c4", "#8c8c8c", "#8c8c8c"];
let obsMenu: MutationObserver | null = null;
let docObs: Document | null = null;

function colorir(menu: Document): void {
  try {
    const sel = ["Menu.Item", "MenuJ.Item"].map((n) => resolverNome(n)).filter(Boolean).map((c) => "." + c!.split(" ")[0]);
    if (!sel.length) return;
    menu.querySelectorAll<HTMLElement>(sel.join(",")).forEach((it) => {
      const w = it.parentElement;
      const i = w?.parentElement ? Array.prototype.indexOf.call(w.parentElement.children, w) : -1;
      const c = CORES_IC[i] ?? CORES_IC[CORES_IC.length - 1];
      if (it.style.getPropertyValue("--bct-ic") !== c) it.style.setProperty("--bct-ic", c);
    });
  } catch {
    /* fica a cor de foco */
  }
}

export function marcarMenu(menu: Document, sp: Document | null, ligado: boolean): void {
  const raiz = menu.documentElement.style;
  if (!ligado) {
    raiz.removeProperty("--bct-usuario");
    raiz.removeProperty("--bct-avatar");
    obsMenu?.disconnect();
    obsMenu = null;
    return;
  }
  colorir(menu);
  if (obsMenu && docObs !== menu) {
    obsMenu.disconnect();
    obsMenu = null;
  }
  if (!obsMenu && menu.body) {
    docObs = menu;
    // o menu redesenha os itens (com e sem jogo aberto): recolore quando mudar
    let pend = 0;
    obsMenu = new MutationObserver(() => {
      if (pend) return;
      pend = (menu.defaultView ?? window).setTimeout(() => ((pend = 0), colorir(menu)), 200);
    });
    obsMenu.observe(menu.body, { childList: true, subtree: true });
  }
  const nome = nomeDoUsuario();
  if (nome) raiz.setProperty("--bct-usuario", JSON.stringify(nome));
  const av = sp ? avatarDoCabecalho(sp) : null;
  if (av) raiz.setProperty("--bct-avatar", `url(${JSON.stringify(av)})`);
}
