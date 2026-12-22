// SPDX-License-Identifier: GPL-3.0-or-later
/* Tipos da Home própria dos temas (independente do Steam: a prévia local usa os mesmos componentes). */

export type Layout = "ps5" | "xbox" | "switch" | "prisma";

export type Jogo = {
  id: number;
  nome: string;
  capa: string; // capa em pé (600x900)
  hero: string; // arte larga de fundo
  logo: string;
  horas: number;
  ultimo: number; // epoch em segundos; 0 = nunca
};

export type Acoes = {
  jogar: (j: Jogo) => void;
  detalhes: (j: Jogo) => void;
  biblioteca: () => void;
  favoritos: () => void; // direto na coleção Favoritos do Steam
  loja: () => void;
  pesquisar: () => void;
  configuracoes: () => void;
  midia: () => void;
  amigos: () => void;
  controles: () => void;
  energia: () => void;
  personalizar: () => void;
  conquistas: (j: Jogo) => void;
  /** Opções que antes só existiam na página original do Steam (agora no painel "Opções" da nossa página). */
  controle: (j: Jogo) => void; // configuração do controle deste jogo
  propriedades: (j: Jogo) => void; // opções de inicialização, compatibilidade (Proton), atalho
  capturas: (j: Jogo) => void; // Mídia do Steam
  favorito: (j: Jogo) => void; // põe/tira dos favoritos
  ocultar: (j: Jogo) => void; // oculta e volta (o jogo some da Home/Biblioteca)
  /** Abre a página original do Steam para o jogo (sem o tema), para opções que só ela tem. */
  original: (j: Jogo) => void;
  voltar: () => void;
};

export type Contexto = {
  jogos: Jogo[];
  usuario: string;
  avatar: string | null;
  acoes: Acoes;
};
