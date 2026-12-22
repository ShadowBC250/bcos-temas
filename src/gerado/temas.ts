// GERADO por scripts/dev/compilar_temas.py — não editar.
/* eslint-disable */
import type { TemaCompilado } from "../motor/tipos";
export const TEMAS: Record<string, TemaCompilado> = {
 "arena": {
  "meta": {
   "nome": "Arena",
   "referencia": "Xbox Series",
   "descricao": "Arte do jogo em tela cheia, fila de blocos na parte de baixo com o focado bem maior, contorno verde, cantos retos.",
   "fonte": "selawik",
   "vars": {
    "--bct-fundo": "#0b0c0d",
    "--bct-superficie": "rgba(38, 40, 43, 0.92)",
    "--bct-superficie-2": "#2a2d31",
    "--bct-texto": "#ffffff",
    "--bct-texto-2": "#b5b9be",
    "--bct-destaque": "#2a9c3c",
    "--bct-foco": "#4ec94e",
    "--bct-foco-largura": "3px",
    "--bct-raio-capa": "4px",
    "--bct-raio-botao": "4px",
    "--bct-raio-painel": "4px",
    "--bct-sombra-foco": "0 0 0 1px rgba(0, 0, 0, 0.5)",
    "--bct-escala-capa-foco": "1.04",
    "--bct-hero-escurecer": "linear-gradient(to top, rgba(11, 12, 13, 0.88) 0%, rgba(11, 12, 13, 0.3) 40%, rgba(11, 12, 13, 0) 65%)",
    "--bct-botao-foco-fundo": "#ffffff",
    "--bct-botao-foco-texto": "#0b0c0d",
    "--bct-rodape": "rgba(11, 12, 13, 0.94)",
    "--bct-aba-sel-fundo": "#2a9c3c",
    "--bct-aba-sel-texto": "#ffffff",
    "--bct-rotulo-tamanho": "22px",
    "--bct-rotulo-peso": "600",
    "--bct-rotulo-espaco": "0"
   }
  },
  "regras": [
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct]",
    "--bct-texto-3: color-mix(in srgb, var(--bct-texto-2) 70%, var(--bct-fundo));"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct] body",
    "background-color: var(--bct-fundo); color: var(--bct-texto);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton",
    "border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton.gpfocus, .DialogButton:focus",
    "background: var(--bct-botao-foco-fundo); color: var(--bct-botao-foco-texto); box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    ".%Rodape.Barra%",
    "background: var(--bct-rodape); backdrop-filter: none;"
   ],
   [
    [
     "sp"
    ],
    ".%Capa.Caixa%, .%Capa.Caixa% img, .%Capa.Fundo%",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Midia%, .%Carrossel.Midia% img",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .gpfocus .%Capa.Caixa%, html[data-bct] .%Capa.Caixa%.gpfocus, html[data-bct] .%Capa.Caixa%.Focusable:focus, html[data-bct] .gpfocus .%Carrossel.Midia%, html[data-bct] .%Carrossel.Midia%.gpfocus",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco), var(--bct-sombra-foco); outline: none;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"min\"] .gpfocus .%Capa.Caixa%, html[data-bct-fx=\"min\"] .%Capa.Caixa%.gpfocus, html[data-bct-fx=\"min\"] .%Capa.Caixa%.Focusable:focus, html[data-bct-fx=\"min\"] .gpfocus .%Carrossel.Midia%",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "@keyframes bct-pulso",
    "0%, 100% { opacity: 1; }\n  50% { opacity: 0.3; }"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"pulso\"] .gpfocus .%Capa.Caixa%::after, html[data-bct-fx=\"pulso\"] .gpfocus .%Carrossel.Midia%::after",
    "content: \"\"; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: 0 0 14px 2px var(--bct-foco); animation: bct-pulso 2.4s ease-in-out infinite;"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Rotulo%",
    "font-size: calc(var(--bct-rotulo-tamanho) * var(--bct-escala-texto)); font-weight: var(--bct-rotulo-peso); letter-spacing: var(--bct-rotulo-espaco); color: var(--bct-texto);"
   ],
   [
    [
     "sp"
    ],
    ".%Abas.Aba%.%Abas.Selecionada%",
    "color: var(--bct-aba-sel-texto); background: var(--bct-aba-sel-fundo); border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp"
    ],
    ".%Hero.Fundo%::after",
    "content: \"\"; position: absolute; inset: 0; pointer-events: none; background: var(--bct-hero-escurecer);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%",
    "background: var(--bct-aba-sel-fundo) !important; color: var(--bct-aba-sel-texto) !important; border-radius: var(--bct-raio-painel);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%.gpfocus",
    "box-shadow: inset 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-hp] .%Topo.Barra%",
    "display: none !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%::before, html[data-bct] .%MenuJ.Painel%::before",
    "content: var(--bct-usuario, \"\"); position: absolute; top: 18px; left: 16px; right: 10px; height: 44px; padding-left: 54px; display: flex; align-items: center; font-size: 17px; font-weight: 700; color: var(--bct-texto); background: var(--bct-avatar, none) left center / 44px 44px no-repeat; border-radius: 22px;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "margin: 2px 8px !important; width: calc(100% - 16px) !important; box-sizing: border-box !important; justify-content: flex-start !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Ponto%, html[data-bct] .%MenuJ.Ponto%",
    "display: none !important;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz%",
    "background: linear-gradient(180deg, #17191c 0%, #0d0e10 100%);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%",
    "background: rgba(255, 255, 255, 0.08); color: #fff; border-radius: 4px;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%.%Paginas.Sel%",
    "background: #fff; color: #111;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%, html[data-bct] .%MenuJ.Painel%",
    "background: #1b1c1f !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%::before, html[data-bct] .%MenuJ.Painel%::before",
    "background-size: 40px 40px; background-position: 2px center;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "border-radius: 3px !important; color: #e8e8e8 !important; border-left: 5px solid transparent !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Icone%, html[data-bct] .%MenuJ.Icone%",
    "color: var(--bct-foco) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus, html[data-bct] .%MenuJ.Item%.gpfocus",
    "background: #fff !important; color: #111 !important; border-left-color: var(--bct-foco) !important; box-shadow: 0 0 12px rgba(0, 0, 0, 0.4) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus .%Menu.Rotulo%, html[data-bct] .%Menu.Item%.gpfocus .%Menu.Icone%, html[data-bct] .%MenuJ.Item%.gpfocus .%MenuJ.Rotulo%, html[data-bct] .%MenuJ.Item%.gpfocus .%MenuJ.Icone%",
    "color: #111 !important; font-weight: 600 !important;"
   ]
  ]
 },
 "confete": {
  "meta": {
   "nome": "Confete",
   "referencia": "Nintendo Switch 2",
   "descricao": "Fundo claro (ou escuro) liso com toque de cor, ícones grandes bem arredondados no meio da tela, contorno azul com folga.",
   "fonte": "nunito",
   "variante_padrao": "claro",
   "vars": {
    "--bct-destaque": "#e23b3b",
    "--bct-foco-largura": "4px",
    "--bct-raio-capa": "16px",
    "--bct-raio-botao": "999px",
    "--bct-raio-painel": "16px",
    "--bct-sombra-foco": "0 6px 18px rgba(0, 0, 0, 0.18)",
    "--bct-escala-capa-foco": "1.05",
    "--bct-hero-escurecer": "none",
    "--bct-botao-foco-fundo": "var(--bct-superficie)",
    "--bct-botao-foco-texto": "var(--bct-texto)",
    "--bct-rodape": "var(--bct-fundo)",
    "--bct-aba-sel-fundo": "var(--bct-superficie)",
    "--bct-aba-sel-texto": "var(--bct-texto)",
    "--bct-rotulo-tamanho": "24px",
    "--bct-rotulo-peso": "700",
    "--bct-rotulo-espaco": "0"
   },
   "variantes": {
    "escuro": {
     "--bct-fundo": "#2b2d31",
     "--bct-superficie": "#3a3d42",
     "--bct-superficie-2": "#45484e",
     "--bct-texto": "#ffffff",
     "--bct-texto-2": "#c2c4c8",
     "--bct-foco": "#2fd3e8",
     "--bct-home-fundo": "radial-gradient(110% 85% at 0% 100%, rgba(47, 211, 232, 0.12) 0%, rgba(47, 211, 232, 0) 60%), #2b2d31"
    },
    "claro": {
     "--bct-fundo": "#ebebeb",
     "--bct-superficie": "#ffffff",
     "--bct-superficie-2": "#dcdcdc",
     "--bct-texto": "#2a2a2a",
     "--bct-texto-2": "#5f6166",
     "--bct-foco": "#1e9bf0",
     "--bct-home-fundo": "radial-gradient(110% 85% at 0% 100%, rgba(186, 222, 246, 0.9) 0%, rgba(186, 222, 246, 0) 60%), radial-gradient(80% 70% at 100% 0%, rgba(248, 214, 214, 0.85) 0%, rgba(248, 214, 214, 0) 60%), #f2f2f2"
    }
   }
  },
  "regras": [
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct]",
    "--bct-texto-3: color-mix(in srgb, var(--bct-texto-2) 70%, var(--bct-fundo));"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct] body",
    "background-color: var(--bct-fundo); color: var(--bct-texto);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton",
    "border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton.gpfocus, .DialogButton:focus",
    "background: var(--bct-botao-foco-fundo); color: var(--bct-botao-foco-texto); box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    ".%Rodape.Barra%",
    "background: var(--bct-rodape); backdrop-filter: none;"
   ],
   [
    [
     "sp"
    ],
    ".%Capa.Caixa%, .%Capa.Caixa% img, .%Capa.Fundo%",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Midia%, .%Carrossel.Midia% img",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .gpfocus .%Capa.Caixa%, html[data-bct] .%Capa.Caixa%.gpfocus, html[data-bct] .%Capa.Caixa%.Focusable:focus, html[data-bct] .gpfocus .%Carrossel.Midia%, html[data-bct] .%Carrossel.Midia%.gpfocus",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco), var(--bct-sombra-foco); outline: none;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"min\"] .gpfocus .%Capa.Caixa%, html[data-bct-fx=\"min\"] .%Capa.Caixa%.gpfocus, html[data-bct-fx=\"min\"] .%Capa.Caixa%.Focusable:focus, html[data-bct-fx=\"min\"] .gpfocus .%Carrossel.Midia%",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "@keyframes bct-pulso",
    "0%, 100% { opacity: 1; }\n  50% { opacity: 0.3; }"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"pulso\"] .gpfocus .%Capa.Caixa%::after, html[data-bct-fx=\"pulso\"] .gpfocus .%Carrossel.Midia%::after",
    "content: \"\"; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: 0 0 14px 2px var(--bct-foco); animation: bct-pulso 2.4s ease-in-out infinite;"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Rotulo%",
    "font-size: calc(var(--bct-rotulo-tamanho) * var(--bct-escala-texto)); font-weight: var(--bct-rotulo-peso); letter-spacing: var(--bct-rotulo-espaco); color: var(--bct-texto);"
   ],
   [
    [
     "sp"
    ],
    ".%Abas.Aba%.%Abas.Selecionada%",
    "color: var(--bct-aba-sel-texto); background: var(--bct-aba-sel-fundo); border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp"
    ],
    ".%Hero.Fundo%::after",
    "content: \"\"; position: absolute; inset: 0; pointer-events: none; background: var(--bct-hero-escurecer);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%",
    "background: var(--bct-aba-sel-fundo) !important; color: var(--bct-aba-sel-texto) !important; border-radius: var(--bct-raio-painel);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%.gpfocus",
    "box-shadow: inset 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-hp] .%Topo.Barra%",
    "display: none !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%::before, html[data-bct] .%MenuJ.Painel%::before",
    "content: var(--bct-usuario, \"\"); position: absolute; top: 18px; left: 16px; right: 10px; height: 44px; padding-left: 54px; display: flex; align-items: center; font-size: 17px; font-weight: 700; color: var(--bct-texto); background: var(--bct-avatar, none) left center / 44px 44px no-repeat; border-radius: 22px;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "margin: 2px 8px !important; width: calc(100% - 16px) !important; box-sizing: border-box !important; justify-content: flex-start !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Ponto%, html[data-bct] .%MenuJ.Ponto%",
    "display: none !important;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz%",
    "background: var(--bct-fundo);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%",
    "background: var(--bct-superficie); color: var(--bct-texto); border-radius: 999px;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%.%Paginas.Sel%",
    "background: var(--bct-foco); color: #fff;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Topo.Barra%::before, html[data-bct] .%Biblioteca.Raiz% .%Paginas.Linha%::before, html[data-bct] .%Biblioteca.Raiz% .%Paginas.Linha% > div::before",
    "background: var(--bct-fundo) !important; backdrop-filter: none !important;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Rodape.Barra% img[src*=\"steaminputglyphs\"]",
    "background: #2a2a2a; border-radius: 999px; border: 1px solid #2a2a2a;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Linha% img[src*=\"steaminputglyphs\"]",
    "background: #2a2a2a; border-radius: 6px;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Rodape.Barra% svg path",
    "fill: var(--bct-fundo);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Rodape.Barra% svg path:first-child",
    "fill: var(--bct-texto);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Cartao.Capa% > span",
    "color: #fff;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .abasbc-grupo",
    "color: var(--bct-texto);"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%, html[data-bct] .%MenuJ.Painel%",
    "background: var(--bct-superficie) !important; border-radius: 0 24px 24px 0 !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "border-radius: 999px !important; color: var(--bct-texto) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Rotulo%, html[data-bct] .%MenuJ.Rotulo%",
    "color: var(--bct-texto) !important; font-weight: 600 !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Icone%, html[data-bct] .%MenuJ.Icone%",
    "background: var(--bct-foco) !important; color: #fff !important; border-radius: 50% !important; padding: 6px !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus, html[data-bct] .%MenuJ.Item%.gpfocus",
    "background: var(--bct-superficie) !important; box-shadow: inset 0 0 0 3px var(--bct-foco) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Icone%, html[data-bct] .%MenuJ.Icone%",
    "background: var(--bct-ic, var(--bct-foco)) !important;"
   ]
  ]
 },
 "nebulosa": {
  "meta": {
   "nome": "Nebulosa",
   "referencia": "PlayStation 5",
   "descricao": "Fundo azul-escuro, arte do jogo em tela cheia, fila de ícones pequenos no alto com o focado bem maior, contorno branco fino.",
   "fonte": "inter",
   "vars": {
    "--bct-fundo": "#0a0e1a",
    "--bct-superficie": "rgba(28, 34, 52, 0.86)",
    "--bct-superficie-2": "#1b2236",
    "--bct-texto": "#f4f6fb",
    "--bct-texto-2": "#a9b1c6",
    "--bct-destaque": "#2f6fe4",
    "--bct-foco": "#ffffff",
    "--bct-foco-largura": "2px",
    "--bct-raio-capa": "12px",
    "--bct-raio-botao": "999px",
    "--bct-raio-painel": "12px",
    "--bct-sombra-foco": "0 0 12px rgba(255, 255, 255, 0.35)",
    "--bct-escala-capa-foco": "1.06",
    "--bct-hero-escurecer": "linear-gradient(to top, #0a0e1a 0%, rgba(10, 14, 26, 0.55) 30%, rgba(10, 14, 26, 0) 60%), linear-gradient(to right, rgba(10, 14, 26, 0.55) 0%, rgba(10, 14, 26, 0) 45%)",
    "--bct-botao-foco-fundo": "#ffffff",
    "--bct-botao-foco-texto": "#0a0e1a",
    "--bct-rodape": "rgba(10, 14, 26, 0.78)",
    "--bct-aba-sel-fundo": "rgba(255, 255, 255, 0.12)",
    "--bct-aba-sel-texto": "#ffffff",
    "--bct-rotulo-tamanho": "26px",
    "--bct-rotulo-peso": "300",
    "--bct-rotulo-espaco": "0.01em"
   }
  },
  "regras": [
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct]",
    "--bct-texto-3: color-mix(in srgb, var(--bct-texto-2) 70%, var(--bct-fundo));"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct] body",
    "background-color: var(--bct-fundo); color: var(--bct-texto);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton",
    "border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton.gpfocus, .DialogButton:focus",
    "background: var(--bct-botao-foco-fundo); color: var(--bct-botao-foco-texto); box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    ".%Rodape.Barra%",
    "background: var(--bct-rodape); backdrop-filter: none;"
   ],
   [
    [
     "sp"
    ],
    ".%Capa.Caixa%, .%Capa.Caixa% img, .%Capa.Fundo%",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Midia%, .%Carrossel.Midia% img",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .gpfocus .%Capa.Caixa%, html[data-bct] .%Capa.Caixa%.gpfocus, html[data-bct] .%Capa.Caixa%.Focusable:focus, html[data-bct] .gpfocus .%Carrossel.Midia%, html[data-bct] .%Carrossel.Midia%.gpfocus",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco), var(--bct-sombra-foco); outline: none;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"min\"] .gpfocus .%Capa.Caixa%, html[data-bct-fx=\"min\"] .%Capa.Caixa%.gpfocus, html[data-bct-fx=\"min\"] .%Capa.Caixa%.Focusable:focus, html[data-bct-fx=\"min\"] .gpfocus .%Carrossel.Midia%",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "@keyframes bct-pulso",
    "0%, 100% { opacity: 1; }\n  50% { opacity: 0.3; }"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"pulso\"] .gpfocus .%Capa.Caixa%::after, html[data-bct-fx=\"pulso\"] .gpfocus .%Carrossel.Midia%::after",
    "content: \"\"; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: 0 0 14px 2px var(--bct-foco); animation: bct-pulso 2.4s ease-in-out infinite;"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Rotulo%",
    "font-size: calc(var(--bct-rotulo-tamanho) * var(--bct-escala-texto)); font-weight: var(--bct-rotulo-peso); letter-spacing: var(--bct-rotulo-espaco); color: var(--bct-texto);"
   ],
   [
    [
     "sp"
    ],
    ".%Abas.Aba%.%Abas.Selecionada%",
    "color: var(--bct-aba-sel-texto); background: var(--bct-aba-sel-fundo); border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp"
    ],
    ".%Hero.Fundo%::after",
    "content: \"\"; position: absolute; inset: 0; pointer-events: none; background: var(--bct-hero-escurecer);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%",
    "background: var(--bct-aba-sel-fundo) !important; color: var(--bct-aba-sel-texto) !important; border-radius: var(--bct-raio-painel);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%.gpfocus",
    "box-shadow: inset 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-hp] .%Topo.Barra%",
    "display: none !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%::before, html[data-bct] .%MenuJ.Painel%::before",
    "content: var(--bct-usuario, \"\"); position: absolute; top: 18px; left: 16px; right: 10px; height: 44px; padding-left: 54px; display: flex; align-items: center; font-size: 17px; font-weight: 700; color: var(--bct-texto); background: var(--bct-avatar, none) left center / 44px 44px no-repeat; border-radius: 22px;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "margin: 2px 8px !important; width: calc(100% - 16px) !important; box-sizing: border-box !important; justify-content: flex-start !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Ponto%, html[data-bct] .%MenuJ.Ponto%",
    "display: none !important;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz%",
    "background: radial-gradient(120% 90% at 70% 0%, #1b2a4a 0%, #0b1020 55%, #05070d 100%);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%",
    "background: transparent; color: rgba(255, 255, 255, 0.6); border-radius: 0; padding-bottom: 6px; border-bottom: 3px solid transparent;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%.%Paginas.Sel%",
    "background: transparent; color: #fff; border-bottom-color: #fff;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Titulo%",
    "text-transform: none; letter-spacing: 0.02em;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .abasbc-grupo",
    "font-weight: 400; text-transform: none; color: rgba(255, 255, 255, 0.8);"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%, html[data-bct] .%MenuJ.Painel%",
    "background: linear-gradient(90deg, rgba(14, 18, 30, 0.97), rgba(14, 18, 30, 0.9)) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "border-radius: 12px !important; color: rgba(255, 255, 255, 0.75) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus, html[data-bct] .%MenuJ.Item%.gpfocus",
    "background: #fff !important; color: #111 !important; box-shadow: 0 0 16px rgba(255, 255, 255, 0.3) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus .%Menu.Rotulo%, html[data-bct] .%Menu.Item%.gpfocus .%Menu.Icone%, html[data-bct] .%MenuJ.Item%.gpfocus .%MenuJ.Rotulo%, html[data-bct] .%MenuJ.Item%.gpfocus .%MenuJ.Icone%",
    "color: #111 !important; font-weight: 600 !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.%Menu.Ativo% .%Menu.Rotulo%, html[data-bct] .%MenuJ.Item%.%MenuJ.Ativo% .%MenuJ.Rotulo%",
    "font-weight: 600 !important;"
   ]
  ]
 },
 "prisma": {
  "meta": {
   "nome": "Prisma",
   "referencia": "Tema próprio (vidro flutuante)",
   "descricao": "Painéis de vidro flutuando sobre a arte do jogo, manchas de cor rosa, roxa e azul, cantos bem arredondados e foco em pílula branca.",
   "fonte": "inter",
   "vars": {
    "--bct-fundo": "#0d0b1f",
    "--bct-superficie": "rgba(42, 36, 80, 0.72)",
    "--bct-superficie-2": "#221d45",
    "--bct-texto": "#ffffff",
    "--bct-texto-2": "#b9b3d9",
    "--bct-destaque": "#ff4f9a",
    "--bct-foco": "#ffffff",
    "--bct-foco-largura": "3px",
    "--bct-raio-capa": "22px",
    "--bct-raio-botao": "999px",
    "--bct-raio-painel": "26px",
    "--bct-sombra-foco": "0 0 28px rgba(255, 120, 200, 0.55)",
    "--bct-escala-capa-foco": "1.06",
    "--bct-hero-escurecer": "linear-gradient(90deg, rgba(13, 11, 31, 0.85) 0%, rgba(13, 11, 31, 0.2) 70%)",
    "--bct-botao-foco-fundo": "#ffffff",
    "--bct-botao-foco-texto": "#17122c",
    "--bct-rodape": "rgba(30, 26, 60, 0.8)",
    "--bct-aba-sel-fundo": "#ffffff",
    "--bct-aba-sel-texto": "#17122c",
    "--bct-rotulo-tamanho": "24px",
    "--bct-rotulo-peso": "800",
    "--bct-rotulo-espaco": "0"
   }
  },
  "regras": [
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct]",
    "--bct-texto-3: color-mix(in srgb, var(--bct-texto-2) 70%, var(--bct-fundo));"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    "html[data-bct] body",
    "background-color: var(--bct-fundo); color: var(--bct-texto);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton",
    "border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp",
     "menu",
     "qam"
    ],
    ".DialogButton.gpfocus, .DialogButton:focus",
    "background: var(--bct-botao-foco-fundo); color: var(--bct-botao-foco-texto); box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    ".%Rodape.Barra%",
    "background: var(--bct-rodape); backdrop-filter: none;"
   ],
   [
    [
     "sp"
    ],
    ".%Capa.Caixa%, .%Capa.Caixa% img, .%Capa.Fundo%",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Midia%, .%Carrossel.Midia% img",
    "border-radius: var(--bct-raio-capa);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .gpfocus .%Capa.Caixa%, html[data-bct] .%Capa.Caixa%.gpfocus, html[data-bct] .%Capa.Caixa%.Focusable:focus, html[data-bct] .gpfocus .%Carrossel.Midia%, html[data-bct] .%Carrossel.Midia%.gpfocus",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco), var(--bct-sombra-foco); outline: none;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"min\"] .gpfocus .%Capa.Caixa%, html[data-bct-fx=\"min\"] .%Capa.Caixa%.gpfocus, html[data-bct-fx=\"min\"] .%Capa.Caixa%.Focusable:focus, html[data-bct-fx=\"min\"] .gpfocus .%Carrossel.Midia%",
    "box-shadow: 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "@keyframes bct-pulso",
    "0%, 100% { opacity: 1; }\n  50% { opacity: 0.3; }"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-fx=\"pulso\"] .gpfocus .%Capa.Caixa%::after, html[data-bct-fx=\"pulso\"] .gpfocus .%Carrossel.Midia%::after",
    "content: \"\"; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; box-shadow: 0 0 14px 2px var(--bct-foco); animation: bct-pulso 2.4s ease-in-out infinite;"
   ],
   [
    [
     "sp"
    ],
    ".%Carrossel.Rotulo%",
    "font-size: calc(var(--bct-rotulo-tamanho) * var(--bct-escala-texto)); font-weight: var(--bct-rotulo-peso); letter-spacing: var(--bct-rotulo-espaco); color: var(--bct-texto);"
   ],
   [
    [
     "sp"
    ],
    ".%Abas.Aba%.%Abas.Selecionada%",
    "color: var(--bct-aba-sel-texto); background: var(--bct-aba-sel-fundo); border-radius: var(--bct-raio-botao);"
   ],
   [
    [
     "sp"
    ],
    ".%Hero.Fundo%::after",
    "content: \"\"; position: absolute; inset: 0; pointer-events: none; background: var(--bct-hero-escurecer);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%",
    "background: var(--bct-aba-sel-fundo) !important; color: var(--bct-aba-sel-texto) !important; border-radius: var(--bct-raio-painel);"
   ],
   [
    [
     "qam"
    ],
    ".%Qam.Aba%.%Qam.Selecionada%.gpfocus",
    "box-shadow: inset 0 0 0 var(--bct-foco-largura) var(--bct-foco);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct-hp] .%Topo.Barra%",
    "display: none !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%::before, html[data-bct] .%MenuJ.Painel%::before",
    "content: var(--bct-usuario, \"\"); position: absolute; top: 18px; left: 16px; right: 10px; height: 44px; padding-left: 54px; display: flex; align-items: center; font-size: 17px; font-weight: 700; color: var(--bct-texto); background: var(--bct-avatar, none) left center / 44px 44px no-repeat; border-radius: 22px;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "margin: 2px 8px !important; width: calc(100% - 16px) !important; box-sizing: border-box !important; justify-content: flex-start !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Ponto%, html[data-bct] .%MenuJ.Ponto%",
    "display: none !important;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz%",
    "background: radial-gradient(60% 70% at 0% 100%, rgba(255, 60, 140, 0.35) 0%, rgba(255, 60, 140, 0) 70%), radial-gradient(50% 60% at 100% 0%, rgba(140, 80, 255, 0.3) 0%, rgba(140, 80, 255, 0) 70%), radial-gradient(40% 50% at 20% 100%, rgba(40, 140, 255, 0.3) 0%, rgba(40, 140, 255, 0) 70%), #0d0b1f;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%",
    "background: linear-gradient(155deg, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.05)); color: rgba(255, 255, 255, 0.85); border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.14);"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Aba%.%Paginas.Sel%",
    "background: #fff; color: #17122c; border-color: #fff;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .%Paginas.Titulo%",
    "text-transform: none; font-weight: 800;"
   ],
   [
    [
     "sp"
    ],
    "html[data-bct] .%Biblioteca.Raiz% .abasbc-grupo",
    "font-weight: 700; letter-spacing: 0.06em; color: rgba(255, 255, 255, 0.7);"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Painel%, html[data-bct] .%MenuJ.Painel%",
    "background: linear-gradient(155deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 60%), rgba(24, 20, 50, 0.94) !important; margin: 12px !important; height: calc(100% - 24px) !important; border-radius: 26px !important; border: 1px solid rgba(255, 255, 255, 0.16) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%, html[data-bct] .%MenuJ.Item%",
    "border-radius: 18px !important; color: rgba(255, 255, 255, 0.85) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus, html[data-bct] .%MenuJ.Item%.gpfocus",
    "background: #fff !important; color: #17122c !important; box-shadow: 0 0 14px rgba(255, 120, 200, 0.5) !important;"
   ],
   [
    [
     "menu"
    ],
    "html[data-bct] .%Menu.Item%.gpfocus .%Menu.Rotulo%, html[data-bct] .%Menu.Item%.gpfocus .%Menu.Icone%, html[data-bct] .%MenuJ.Item%.gpfocus .%MenuJ.Rotulo%, html[data-bct] .%MenuJ.Item%.gpfocus .%MenuJ.Icone%",
    "color: #17122c !important; font-weight: 700 !important;"
   ]
  ]
 }
};
export const SELETORES: Record<string, string[]> = {"Capa.Caixa": ["LibraryItemBox"], "Capa.Fundo": ["GreyBackground"], "Carrossel.Raiz": ["BasicGameCarousel", "BasicGameCarouselItemMediaContainer"], "Carrossel.Midia": ["BasicGameCarouselItemMediaContainer"], "Carrossel.Rotulo": ["CarouselGameLabelWrapper"], "Home.Recentes": ["RecentSection", "TabbedContent"], "Hero.Fundo": ["RecentGamesBackgroundContainer"], "Hero.Imagens": ["RecentGamesBackgroundImages"], "Hero.Cabecalho": ["RecentGamesHeader"], "Rodape.Barra": ["BasicFooter"], "Abas.Aba": ["Tab", "TabHeaderRowWrapper"], "Abas.Selecionada": ["Selected", "TabHeaderRowWrapper"], "Qam.Aba": ["Tab", "TabGroupPanel"], "Qam.Selecionada": ["Selected", "TabGroupPanel"], "Home.Container": ["RecentGamesContainer", "RecentGamesInnerContainer"], "Home.Interno": ["RecentGamesInnerContainer", "RecentGamesContainer"], "Hero.Imagem": ["RecentGamesBackgroundImage", "RecentGamesContainer"], "Carrossel.Item": ["BasicGameCarouselItem", "BasicGameCarouselItemMediaContainer"], "Carrossel.Brilho": ["CarouselCapsuleBackgroundGlow", "BasicGameCarousel"], "Carrossel.Destaque": ["Featured", "BasicGameCarousel"], "Topo.Barra": ["Header", "CurrentUserAvatar"], "Biblioteca.Raiz": ["GamepadLibrary"], "Paginas.Linha": ["TabHeaderRowWrapper", "TabRowTabs"], "Paginas.Aba": ["Tab", "TabRowTabs"], "Paginas.Sel": ["Selected", "TabRowTabs"], "Paginas.Titulo": ["TabTitle", "TabRowTabs"], "Menu.Painel": ["Menu", "ItemOuter", "ItemLabel", "!AppColumn"], "Menu.Item": ["Item", "ItemOuter", "ItemLabel", "!AppColumn"], "Menu.Rotulo": ["ItemLabel", "ItemOuter", "!AppColumn"], "Menu.Icone": ["ItemIcon", "ActiveDot", "!AppColumn"], "Menu.Ativo": ["Active", "ActiveDot", "!AppColumn"], "Menu.Ponto": ["ActiveDot", "ItemIcon", "!AppColumn"], "MenuJ.Painel": ["Menu", "ItemOuter", "ItemLabel", "AppColumn"], "MenuJ.Item": ["Item", "ItemOuter", "ItemLabel", "AppColumn"], "MenuJ.Rotulo": ["ItemLabel", "ItemOuter", "AppColumn"], "MenuJ.Icone": ["ItemIcon", "ActiveDot", "AppColumn"], "MenuJ.Ativo": ["Active", "ActiveDot", "AppColumn"], "MenuJ.Ponto": ["ActiveDot", "ItemIcon", "AppColumn"], "Cartao.Caixa": ["LibraryItemBox", "growOutline", "focusAnimation"], "Cartao.Capa": ["Container", "PortraitImage", "LandscapeImage", "GreyBackground"], "Cartao.Brilho": ["LibraryImageBackgroundGlow", "ShowAsHovered"], "Grade.Container": ["Container", "CSSGrid", "Animate"]};
