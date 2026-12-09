// SPDX-License-Identifier: GPL-3.0-or-later
export type Janela = "sp" | "menu" | "qam";

/** Saída de scripts/dev/compilar_temas.py. */
export type TemaCompilado = {
  meta: TemaMeta;
  /** [janelas, seletor (pode ter %Modulo.Chave%), corpo] */
  regras: [string[], string, string][];
};

export type TemaMeta = {
  nome: string;
  referencia?: string;
  descricao: string;
  fonte: string;
  vars: Record<string, string>;
  variantes?: Record<string, Record<string, string>>;
  variante_padrao?: string;
};

export type Efeitos = "min" | "normal" | "pulso";
export type Ajustes = {
  destaque: string | null; // null = do tema
  fonte: string | null; // null = do tema; "steam" = não troca
  texto: number; // 0.9 .. 1.2
  capas: "tema" | "retas" | "suaves" | "redondas";
  home: "tema" | "steam";
  efeitos: Efeitos;
  musica: boolean; // música do jogo focado na Home (arquivos do usuário)
  sons: boolean; // sons de navegação do tema (sintetizados ou trocados pelo usuário em sons/<tema>/)
};

export type Config = {
  versao: 1;
  ativo: boolean;
  tema: string; // id do tema (ex.: "nebulosa") ou "customizado"
  variante: string | null;
  ajustes: Record<string, Ajustes>; // por tema
  customizado: { base: string; variante: string | null; fundo: string | null; superficie: string | null };
};

export const AJUSTES_PADRAO: Ajustes = {
  destaque: null, fonte: null, texto: 1, capas: "tema", home: "tema", efeitos: "normal", musica: true, sons: true,
};

export const CONFIG_PADRAO: Config = {
  versao: 1, ativo: false, tema: "nebulosa", variante: null, ajustes: {},
  customizado: { base: "nebulosa", variante: null, fundo: null, superficie: null },
};
