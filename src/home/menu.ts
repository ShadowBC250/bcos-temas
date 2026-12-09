// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Menu lateral do Steam (janela própria, ~240 px): o CSS do tema desenha o topo com o perfil em
 * .Menu::before (temas/_base.css); aqui só passamos o nome e o avatar como variáveis no <html> da janela.
 */
import { avatarDoCabecalho, nomeDoUsuario } from "./dados";

export function marcarMenu(menu: Document, sp: Document | null, ligado: boolean): void {
  const raiz = menu.documentElement.style;
  if (!ligado) {
    raiz.removeProperty("--bct-usuario");
    raiz.removeProperty("--bct-avatar");
    return;
  }
  const nome = nomeDoUsuario();
  if (nome) raiz.setProperty("--bct-usuario", JSON.stringify(nome));
  const av = sp ? avatarDoCabecalho(sp) : null;
  if (av) raiz.setProperty("--bct-avatar", `url(${JSON.stringify(av)})`);
}
