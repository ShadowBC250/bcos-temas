// SPDX-License-Identifier: GPL-3.0-or-later
/* Visual da Biblioteca e da página do jogo próprias (mesmas medidas em vh/vw da Home; só transform/opacity animam). */
export const CSS_PAGINAS = String.raw`
.bct-pg, .bct-pj { position: absolute; inset: 0; overflow: hidden; color: #fff; z-index: 1; -webkit-font-smoothing: antialiased; user-select: none; }
.bct-pg *, .bct-pj * { box-sizing: border-box; }
.bct-pg .bct-ic, .bct-pj .bct-ic { width: 100%; height: 100%; display: block; }
.bct-pg-fundo { position: absolute; inset: 0; }
.bct-pg-rolagem { position: absolute; overflow: hidden; }
.bct-pg-rolagem::-webkit-scrollbar { display: none; }
.bct-pg-grade { display: flex; flex-direction: column; }
.bct-pg-linha { display: flex; }
.bct-pg-item { position: relative; flex: 0 0 auto; }
.bct-pg-quadro { position: relative; width: 100%; aspect-ratio: 1; transition: transform .18s cubic-bezier(.2,.7,.2,1); }
.bct-pg-quadro > .bct-hp-arte, .bct-pg-quadro > .bct-hp-capa, .bct-pg-quadro > .bct-hp-capa-vazia { border-radius: inherit; overflow: hidden; }
.bct-pg-item.bct-sel { z-index: 2; }

/* ------------------------------------------------ PS5: Biblioteca */
.bct-pg-ps5 .bct-pg-fundo { background: radial-gradient(120% 90% at 80% 0%, #1b2a4a 0%, #0b1020 55%, #05070d 100%); }
.bct-pgp-brilho { position: absolute; inset: -10%; background-size: cover; background-position: center; filter: blur(6vh) saturate(1.2);
  opacity: .28; animation: bct-hp-entra .5s ease-out both; }
.bct-pgp-cab { position: absolute; left: 4.8vw; right: 4.5vw; top: 3.2vh; height: 6.4vh; display: flex; align-items: center; gap: 2vw; }
.bct-pgp-titulo { font-size: calc(3.6vh * var(--bct-escala-texto, 1)); font-weight: 300; }
.bct-pgp-abas span { font-size: calc(2.4vh * var(--bct-escala-texto, 1)); padding: .7vh 1.3vw; border-radius: 99px; color: rgba(255,255,255,.65); }
.bct-pgp-abas .bct-on { background: rgba(255,255,255,.14); color: #fff; font-weight: 600; }
.bct-pgp-conta { font-size: calc(2vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.6); }
.bct-pg-ps5 .bct-pg-rolagem { left: 0; right: 0; top: 13vh; bottom: 0; padding: 2vh 4.8vw 8vh; }
.bct-pg-ps5 .bct-pg-linha { gap: 2.4vh; margin-bottom: 2.6vh; }
.bct-pg-ps5 .bct-pg-item { width: 20.5vh; }
.bct-pg-ps5 .bct-pg-quadro { border-radius: 1.9vh; background: #1a1d26; box-shadow: 0 .6vh 1.4vh rgba(0,0,0,.45); }
.bct-pg-ps5 .bct-sel .bct-pg-quadro { transform: scale(1.08); box-shadow: 0 1.6vh 3.4vh rgba(0,0,0,.6); }
.bct-pg-ps5 .bct-sel .bct-pg-quadro::after { content: ""; position: absolute; inset: -.5vh; border-radius: 2.4vh; pointer-events: none; z-index: 3;
  border: .3vh solid rgba(255,255,255,.96); box-shadow: 0 0 2.6vh .2vh rgba(255,255,255,.32); }
.bct-pg-ps5 .bct-sel .bct-pg-quadro::before { content: ""; position: absolute; inset: -1.4vh; border-radius: 3.2vh; z-index: -1;
  background: radial-gradient(closest-side, rgba(255,255,255,.2), rgba(255,255,255,0)); animation: bct-hp-respira 3s ease-in-out infinite; }
.bct-pg-legenda { margin-top: 1.4vh; font-size: calc(1.75vh * var(--bct-escala-texto, 1)); line-height: 1.25; color: rgba(255,255,255,.7); text-align: left;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; transition: transform .18s; }
.bct-pg-ps5 .bct-sel .bct-pg-legenda { color: #fff; font-weight: 600; transform: translateY(1vh); }

/* ------------------------------------------------ Xbox: Meus jogos */
.bct-pg-xbox .bct-pg-fundo { background: linear-gradient(160deg, #1f2124 0%, #121314 60%, #0b0b0c 100%); }
.bct-pgx-lado { position: absolute; left: 0; top: 0; bottom: 0; width: 19vw; padding: 4vh 1.2vw 3vh; display: flex; flex-direction: column; gap: .6vh;
  background: rgba(255,255,255,.035); border-right: .1vh solid rgba(255,255,255,.07); }
.bct-pgx-titulo { font-size: calc(3.2vh * var(--bct-escala-texto, 1)); font-weight: 600; padding: 0 .8vw 2.4vh; }
.bct-pgx-menu { display: flex; align-items: center; gap: 1vw; height: 5.4vh; padding: 0 .9vw; border-radius: .5vh; font-size: calc(2.1vh * var(--bct-escala-texto, 1));
  color: rgba(255,255,255,.8); position: relative; transition: background .12s; }
.bct-pgx-menu .bct-ic { width: 2.6vh; height: 2.6vh; flex: 0 0 auto; }
.bct-pgx-menu.bct-on { color: #fff; font-weight: 600; background: rgba(255,255,255,.08); }
.bct-pgx-menu.bct-on::before { content: ""; position: absolute; left: 0; top: 1.2vh; bottom: 1.2vh; width: .45vh; border-radius: .3vh; background: var(--bct-foco, #4ec94e); }
.bct-pgx-menu.gpfocus { background: #fff; color: #111; box-shadow: 0 0 0 .35vh var(--bct-foco, #4ec94e); }
.bct-pgx-conta { margin-left: auto; font-size: calc(1.7vh * var(--bct-escala-texto, 1)); opacity: .6; }
.bct-pgx-perfil { display: flex; align-items: center; gap: .8vw; font-size: calc(1.9vh * var(--bct-escala-texto, 1)); padding: 0 .8vw; opacity: .85; }
.bct-pgx-perfil .bct-xbox-avatar { width: 4.4vh; height: 4.4vh; }
.bct-pgx-cab { position: absolute; left: calc(19vw + 3vw); right: 3vw; top: 4vh; height: 5vh; display: flex; align-items: center; }
.bct-pgx-filtro { font-size: calc(1.9vh * var(--bct-escala-texto, 1)); padding: .9vh 1.2vw; border-radius: .5vh; background: rgba(255,255,255,.07); color: rgba(255,255,255,.8); }
.bct-pgx-hora { font-size: calc(2.4vh * var(--bct-escala-texto, 1)); font-variant-numeric: tabular-nums; }
.bct-pg-xbox .bct-pg-rolagem { left: 19vw; right: 0; top: 11vh; bottom: 0; padding: 1.5vh 3vw 6vh; }
.bct-pg-xbox .bct-pg-linha { gap: 1.2vh; margin-bottom: 1.2vh; }
.bct-pg-xbox .bct-pg-item { width: 20.6vh; }
.bct-pg-xbox .bct-pg-quadro { border-radius: .5vh; background: #26282c; box-shadow: 0 .5vh 1.2vh rgba(0,0,0,.5); }
.bct-pg-xbox .bct-sel .bct-pg-quadro { transform: scale(1.06); }
.bct-pg-xbox .bct-sel .bct-pg-quadro::after { content: ""; position: absolute; inset: -.55vh; border-radius: 1vh; pointer-events: none; z-index: 3;
  border: .5vh solid var(--bct-foco, #4ec94e); box-shadow: 0 0 0 .12vh rgba(0,0,0,.55); }
.bct-pg-xbox .bct-sel .bct-pg-quadro::before { content: ""; position: absolute; inset: -.6vh; border-radius: 1vh; z-index: -1;
  box-shadow: 0 0 3.2vh .4vh var(--bct-foco, #4ec94e); animation: bct-hp-respira 2.6s ease-in-out infinite; }
.bct-pg-faixa { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 4vh .8vw 1vh; font-size: calc(1.75vh * var(--bct-escala-texto, 1)); font-weight: 600; line-height: 1.2;
  border-radius: 0 0 .5vh .5vh; background: linear-gradient(to top, rgba(0,0,0,.92), rgba(0,0,0,0)); opacity: 0; transition: opacity .15s;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bct-pg-xbox .bct-sel .bct-pg-faixa { opacity: 1; }
.bct-pg-xbox .bct-sel .bct-hp-arte-logo { opacity: 0; }

/* ------------------------------------------------ Switch: Todos os jogos */
.bct-pg-sw { color: var(--bct-texto, #2a2a2a); }
.bct-pg .bct-sw-status .bct-ic, .bct-pj .bct-sw-status .bct-ic { width: 3.2vh; height: 3.2vh; }
.bct-pg .bct-sw-status, .bct-pj .bct-sw-status { margin-left: 2vw; }
.bct-pgs-cab { position: absolute; left: 5vw; right: 4.6vw; top: 3.6vh; height: 7vh; display: flex; align-items: center; gap: 2vw;
  border-bottom: .2vh solid rgba(128,128,128,.25); }
.bct-pgs-titulo { display: flex; align-items: center; gap: 1vw; font-size: calc(3.2vh * var(--bct-escala-texto, 1)); font-weight: 700; }
.bct-pgs-titulo .bct-ic { width: 3.6vh; height: 3.6vh; color: #e60012; }
.bct-pgs-conta { font-size: calc(2.1vh * var(--bct-escala-texto, 1)); color: var(--bct-texto-2, #777); }
.bct-pg-sw .bct-pg-rolagem { left: 0; right: 0; top: 12vh; bottom: 0; padding: 3vh 5vw 8vh; }
.bct-pg-sw .bct-pg-linha { gap: 2.4vh; margin-bottom: 7vh; }
.bct-pg-sw .bct-pg-item { width: 24vh; }
.bct-pg-sw .bct-pg-quadro { border-radius: 1.4vh; background: var(--bct-superficie-2, #ddd); box-shadow: 0 .4vh 1vh rgba(0,0,0,.12); }
.bct-pg-sw .bct-sel .bct-pg-quadro { animation: bct-hp-pop .32s ease-out; box-shadow: 0 1vh 2.4vh rgba(0,0,0,.22); }
.bct-pg-sw .bct-sel .bct-pg-quadro::before { content: ""; position: absolute; inset: -.9vh; border-radius: 2.2vh; pointer-events: none; z-index: 3; padding: .5vh;
  background: linear-gradient(135deg, var(--bct-foco, #1e9bf0) 0%, #7fd3ff 35%, #9a8cff 70%, var(--bct-foco, #1e9bf0) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
.bct-pg-sw .bct-sel .bct-pg-quadro::after { content: ""; position: absolute; inset: -1vh; border-radius: 2.3vh; z-index: -1;
  box-shadow: 0 0 3vh .4vh var(--bct-foco, #1e9bf0); animation: bct-hp-respira 2.2s ease-in-out infinite; }
.bct-pg-pilula { top: calc(100% + 1.6vh); font-size: calc(2vh * var(--bct-escala-texto, 1)); }
.bct-pgs-rodape { position: absolute; left: 0; right: 0; bottom: 0; height: 7vh; display: flex; justify-content: flex-end; align-items: center; gap: 2.4vw;
  padding: 0 5vw; border-top: .2vh solid rgba(128,128,128,.25); font-size: calc(2vh * var(--bct-escala-texto, 1)); }
.bct-pgs-rodape b { display: inline-flex; align-items: center; justify-content: center; width: 3vh; height: 3vh; border-radius: 50%; margin-right: .5vw;
  background: var(--bct-texto, #2a2a2a); color: var(--bct-superficie, #fff); font-size: calc(1.6vh * var(--bct-escala-texto, 1)); }

/* ------------------------------------------------ PS5: página do jogo */
.bct-pj-ps5 { background: #000; }
.bct-pjp-veu { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to right, rgba(0,0,0,.72) 0%, rgba(0,0,0,.3) 40%, rgba(0,0,0,0) 65%), linear-gradient(to top, rgba(0,0,0,.85) 0%, rgba(0,0,0,0) 45%); }
.bct-pjp-topo { position: absolute; left: 4.8vw; right: 4.5vw; top: 3.2vh; height: 6.4vh; display: flex; align-items: center; }
.bct-pjp-info { position: absolute; left: 8.8vw; top: 20vh; width: 40vw; animation: bct-hp-sobe .35s ease-out both; }
.bct-pjp-logo { display: block; max-width: 30vw; max-height: 18vh; object-fit: contain; object-position: left bottom;
  filter: drop-shadow(0 .3vh 1.2vh rgba(0,0,0,.6)); }
.bct-pjp-titulo { font-size: calc(5.4vh * var(--bct-escala-texto, 1)); font-weight: 600; line-height: 1.1; }
.bct-pjp-acoes { display: flex; gap: 1.2vw; margin-top: 4.5vh; }
.bct-pjp-selos { display: flex; gap: 1.8vw; margin-top: 2.6vh; font-size: calc(2.1vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.85); }
.bct-pjp-selos span { display: flex; align-items: center; gap: .6vw; }
.bct-pjp-selos .bct-ic { width: 2.4vh; height: 2.4vh; }
.bct-pjp-rotulo { position: absolute; left: 8.8vw; top: 66vh; font-size: calc(2.4vh * var(--bct-escala-texto, 1)); font-weight: 600; }
.bct-pjp-cartoes { position: absolute; left: 8.8vw; right: 4.5vw; top: 71vh; display: flex; gap: 1.2vw; }
.bct-pjp-cartao { flex: 0 0 19vw; height: 18vh; border-radius: 1.6vh; padding: 2.2vh 1.3vw; display: flex; flex-direction: column; gap: .6vh;
  background: rgba(40,42,52,.72); backdrop-filter: blur(1vh); transition: transform .15s; position: relative; }
.bct-pjp-cartao-ic { width: 4.2vh; height: 4.2vh; padding: .9vh; border-radius: 50%; background: rgba(255,255,255,.12); margin-bottom: auto; }
.bct-pjp-cartao b { font-size: calc(2.3vh * var(--bct-escala-texto, 1)); font-weight: 600; }
.bct-pjp-cartao span { font-size: calc(1.8vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.65); }
.bct-pjp-cartao.gpfocus { transform: scale(1.04); background: rgba(60,63,76,.9); }
.bct-pjp-cartao.gpfocus::after { content: ""; position: absolute; inset: -.5vh; border-radius: 2.1vh; border: .3vh solid #fff; box-shadow: 0 0 2.4vh rgba(255,255,255,.3); }

/* ------------------------------------------------ Xbox: página do jogo */
.bct-pj-xbox { background: #0b0b0c; }
.bct-pjx-hero { bottom: 30vh; }
.bct-pjx-veu { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to top, #0b0b0c 30vh, rgba(11,11,12,.85) 44vh, rgba(11,11,12,0) 75vh), linear-gradient(to right, rgba(0,0,0,.55), rgba(0,0,0,0) 50%); }
.bct-pjx-hora { position: absolute; right: 3vw; top: 4vh; font-size: calc(2.4vh * var(--bct-escala-texto, 1)); font-variant-numeric: tabular-nums; }
.bct-pjx-bloco { position: absolute; left: 4vw; right: 4vw; top: 30vh; display: flex; align-items: flex-end; gap: 2.4vw; animation: bct-hp-sobe .35s ease-out both; }
.bct-pjx-capa { width: 26vh; height: 26vh; flex: 0 0 auto; border-radius: .5vh; overflow: hidden; box-shadow: 0 1.4vh 3vh rgba(0,0,0,.6); }
.bct-pjx-nome { font-size: calc(4.8vh * var(--bct-escala-texto, 1)); font-weight: 700; line-height: 1.1; text-shadow: 0 .3vh 1.2vh rgba(0,0,0,.6); }
.bct-pjx-sub { font-size: calc(2vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.7); margin: 1vh 0 2.6vh; }
.bct-pjx-botoes { display: flex; gap: 1vw; }
.bct-pjx-jogar, .bct-pjx-bt { display: flex; align-items: center; gap: .8vw; height: 6vh; padding: 0 1.8vw; border-radius: .5vh; font-size: calc(2.2vh * var(--bct-escala-texto, 1)); font-weight: 600;
  transition: transform .12s, box-shadow .12s; }
.bct-pjx-jogar { background: var(--bct-foco, #4ec94e); color: #0b0b0c; min-width: 14vw; justify-content: center; }
.bct-pjx-bt { background: rgba(255,255,255,.1); color: #fff; }
.bct-pjx-jogar .bct-ic, .bct-pjx-bt .bct-ic { width: 2.6vh; height: 2.6vh; }
.bct-pjx-jogar.gpfocus, .bct-pjx-bt.gpfocus { transform: scale(1.04); box-shadow: 0 0 0 .4vh #fff, 0 0 2.6vh .3vh var(--bct-foco, #4ec94e); }
.bct-pjx-bt.gpfocus { background: #fff; color: #111; }
.bct-pjx-cartoes { position: absolute; left: 4vw; right: 4vw; top: 68vh; display: flex; gap: 1vw; }
.bct-pjx-cartao { flex: 1 1 0; height: 20vh; border-radius: .5vh; padding: 2.2vh 1.2vw; display: flex; flex-direction: column; gap: .5vh;
  background: #1d1f22; position: relative; transition: transform .12s; }
.bct-pjx-cartao .bct-ic { width: 3.6vh; height: 3.6vh; margin-bottom: auto; color: var(--bct-foco, #4ec94e); }
.bct-pjx-cartao b { font-size: calc(2.4vh * var(--bct-escala-texto, 1)); }
.bct-pjx-cartao span { font-size: calc(1.8vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.6); }
.bct-pjx-cartao.gpfocus { transform: scale(1.03); }
.bct-pjx-cartao.gpfocus::after { content: ""; position: absolute; inset: -.55vh; border-radius: 1vh; border: .5vh solid var(--bct-foco, #4ec94e);
  box-shadow: 0 0 3vh .3vh var(--bct-foco, #4ec94e); }

/* ------------------------------------------------ Switch: página do jogo */
.bct-pj-sw { color: var(--bct-texto, #2a2a2a); }
.bct-pjs-cab { position: absolute; left: 5vw; right: 4.6vw; top: 3.6vh; height: 7vh; display: flex; align-items: center; }
.bct-pjs-capa { position: absolute; left: 7vw; top: 17vh; width: 52vh; height: 52vh; border-radius: 2.2vh; background: var(--bct-superficie-2, #ddd);
  box-shadow: 0 1.4vh 3.4vh rgba(0,0,0,.22); animation: bct-hp-pop .35s ease-out; }
.bct-pjs-capa > .bct-hp-arte, .bct-pjs-capa > .bct-hp-capa { border-radius: 2.2vh; overflow: hidden; }
.bct-pjs-capa::before { content: ""; position: absolute; inset: -1vh; border-radius: 3.1vh; pointer-events: none; z-index: 3; padding: .55vh;
  background: linear-gradient(135deg, var(--bct-foco, #1e9bf0) 0%, #7fd3ff 35%, #9a8cff 70%, var(--bct-foco, #1e9bf0) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }
.bct-pjs-capa::after { content: ""; position: absolute; inset: -1.1vh; border-radius: 3.2vh; z-index: -1;
  box-shadow: 0 0 3.6vh .5vh var(--bct-foco, #1e9bf0); animation: bct-hp-respira 2.2s ease-in-out infinite; }
.bct-pjs-lado { position: absolute; left: calc(7vw + 52vh + 5vw); right: 6vw; top: 17vh; animation: bct-hp-sobe .35s ease-out both; }
.bct-pjs-nome { font-size: calc(4.4vh * var(--bct-escala-texto, 1)); font-weight: 700; line-height: 1.15; }
.bct-pjs-sub { display: flex; gap: 2vw; margin: 1.4vh 0 4vh; font-size: calc(2.1vh * var(--bct-escala-texto, 1)); color: var(--bct-texto-2, #777); }
.bct-pjs-sub span { display: flex; align-items: center; gap: .5vw; }
.bct-pjs-sub .bct-ic { width: 2.4vh; height: 2.4vh; }
.bct-pjs-lista { display: flex; flex-direction: column; gap: 1.4vh; }
.bct-pjs-iniciar, .bct-pjs-op { display: flex; align-items: center; gap: 1.2vw; height: 7vh; padding: 0 1.6vw; border-radius: 99px; font-size: calc(2.4vh * var(--bct-escala-texto, 1)); font-weight: 700;
  position: relative; transition: transform .12s; }
.bct-pjs-iniciar { background: var(--bct-foco, #1e9bf0); color: #fff; justify-content: center; height: 8vh; font-size: calc(2.8vh * var(--bct-escala-texto, 1)); margin-bottom: 1vh;
  box-shadow: 0 .8vh 2vh rgba(30,155,240,.35); }
.bct-pjs-op { background: var(--bct-superficie, #fff); box-shadow: 0 .3vh .8vh rgba(0,0,0,.08); }
.bct-pjs-iniciar .bct-ic, .bct-pjs-op .bct-ic { width: 3vh; height: 3vh; }
.bct-pjs-op .bct-ic { color: var(--bct-foco, #1e9bf0); }
.bct-pjs-iniciar.gpfocus, .bct-pjs-op.gpfocus { transform: scale(1.03); }
.bct-pjs-iniciar.gpfocus::after, .bct-pjs-op.gpfocus::after { content: ""; position: absolute; inset: -.7vh; border-radius: 99px; padding: .45vh;
  background: linear-gradient(135deg, var(--bct-foco, #1e9bf0), #7fd3ff, #9a8cff);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; }

/* ---------- Painel de opções dentro da página do jogo (substitui a página original do Steam) */
.bct-op-veu { position: absolute; inset: 0; background: rgba(0,0,0,.45); animation: bct-op-entra .2s ease-out both; }
.bct-op { position: absolute; display: flex; flex-direction: column; z-index: 5; animation: bct-op-entra .22s ease-out both; }
.bct-op-item { display: flex; align-items: center; gap: 1.1vw; position: relative; transition: transform .12s, background .12s; }
.bct-op-item .bct-ic { flex: 0 0 auto; }
.bct-op-txt { display: flex; flex-direction: column; min-width: 0; }
.bct-op-txt b { font-weight: 600; white-space: nowrap; }
.bct-op-txt small { opacity: .62; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@keyframes bct-op-entra { from { opacity: 0; transform: translateY(1vh); } to { opacity: 1; transform: none; } }

/* PS5: menu flutuante, vidro escuro, item focado branco */
.bct-op-ps5 { left: calc(8.8vw + 17.3vw + 1.2vw + 6.4vh + 1.4vw); top: 19vh; width: 30vw; padding: 1.2vh .6vw; border-radius: 2vh;
  background: rgba(28,30,38,.86); backdrop-filter: blur(2.4vh); box-shadow: 0 2vh 6vh rgba(0,0,0,.55), inset 0 0 0 .12vh rgba(255,255,255,.08); }
.bct-op-ps5 .bct-op-item { height: 7.4vh; padding: 0 1.1vw; border-radius: 1.3vh; color: #fff; }
.bct-op-ps5 .bct-op-item .bct-ic { width: 3vh; height: 3vh; }
.bct-op-ps5 .bct-op-txt b { font-size: calc(2.2vh * var(--bct-escala-texto, 1)); }
.bct-op-ps5 .bct-op-txt small { font-size: calc(1.6vh * var(--bct-escala-texto, 1)); }
.bct-op-ps5 .bct-op-item.gpfocus { background: #fff; color: #111; box-shadow: 0 0 2.4vh rgba(255,255,255,.25); }

/* Xbox: painel lateral à direita, cinza grafite, foco verde */
.bct-op-xbox { top: 0; right: 0; bottom: 0; width: 34vw; padding: 5vh 1.6vw 3vh; background: #1d1f22; box-shadow: -2vh 0 5vh rgba(0,0,0,.55);
  animation: bct-op-lado .22s ease-out both; gap: .6vh; }
@keyframes bct-op-lado { from { transform: translateX(100%); } to { transform: none; } }
.bct-op-cab { display: flex; align-items: center; gap: 1.2vw; margin-bottom: 2.6vh; }
.bct-op-mini { width: 9vh; height: 9vh; border-radius: .4vh; overflow: hidden; flex: 0 0 auto; position: relative; }
.bct-op-cab b { display: block; font-size: calc(2.6vh * var(--bct-escala-texto, 1)); font-weight: 700; line-height: 1.15; }
.bct-op-cab span { font-size: calc(1.8vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.6); }
.bct-op-xbox .bct-op-item { height: 8vh; padding: 0 1.2vw; border-radius: .4vh; background: rgba(255,255,255,.05); color: #fff; }
.bct-op-xbox .bct-op-item .bct-ic { width: 3.2vh; height: 3.2vh; color: var(--bct-foco, #4ec94e); }
.bct-op-xbox .bct-op-txt b { font-size: calc(2.2vh * var(--bct-escala-texto, 1)); }
.bct-op-xbox .bct-op-txt small { font-size: calc(1.6vh * var(--bct-escala-texto, 1)); }
.bct-op-xbox .bct-op-item.gpfocus { background: #fff; color: #111; box-shadow: 0 0 0 .4vh var(--bct-foco, #4ec94e); }
.bct-op-xbox .bct-op-item.gpfocus .bct-ic { color: #111; }

/* Switch: lista completa ao lado da capa (itens mais baixos para caber) */
.bct-pj-sw .bct-pjs-lista { gap: 1.1vh; }
.bct-pj-sw .bct-pjs-op { height: 5.9vh; font-size: calc(2.15vh * var(--bct-escala-texto, 1)); }
.bct-pj-sw .bct-pjs-sub { margin-bottom: 3vh; }

/* ---------- Prisma: página do jogo (ficha de vidro à esquerda, cartões embaixo, menu de opções flutuante) */
.bct-pj-pr { background: #0d0b1f; color: #fff; }
.bct-pj-pr .bct-pr-jogar .bct-ic, .bct-pj-pr .bct-pr-mais .bct-ic { width: 2.6vh; height: 2.6vh; flex: 0 0 auto; }
.bct-pj-pr .bct-pr-status .bct-ic { width: 2.4vh; height: 2.4vh; }
.bct-pjr-tinta { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(55% 70% at 0% 100%, rgba(255,60,140,.45), transparent 70%), linear-gradient(90deg, rgba(13,11,31,.85), rgba(13,11,31,.1) 70%); }
.bct-pjr-ficha { left: 4vw; top: 17.8vh; width: 37.3vw; padding: 4vh 2.3vw 3.6vh; }
.bct-pjr-logo { max-width: 26.7vw; max-height: 14.2vh; display: block; object-fit: contain; object-position: left bottom; }
.bct-pjr-nome { margin-top: 1.8vh; font-size: calc(1.9vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.72); }
.bct-pjr-cartoes { position: absolute; left: 4vw; bottom: 4.3vh; display: flex; gap: 1.9vh; }
.bct-pjr-cartao { position: relative !important; width: 23.7vh; height: 12.3vh; padding: 2.1vh 2.4vh; border-radius: 2.6vh; display: flex; flex-direction: column; justify-content: center;
  transition: transform .12s, box-shadow .12s; }
.bct-pjr-cartao b { font-size: calc(2.6vh * var(--bct-escala-texto, 1)); font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bct-pjr-cartao span { font-size: calc(1.6vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.65); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bct-pjr-cartao.gpfocus { transform: scale(1.05); box-shadow: 0 0 0 .36vh #fff, 0 0 3.3vh rgba(255,120,200,.55); }
.bct-op-pr { left: calc(4vw + 37.3vw + 1.6vw); top: 31vh; width: 25.3vw; padding: 1.4vh; gap: .5vh; border-radius: 3.1vh;
  background: linear-gradient(155deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,.07) 40%, rgba(255,255,255,.05) 100%), rgba(30,26,60,.82);
  box-shadow: inset 0 .12vh 0 rgba(255,255,255,.28), inset 0 0 0 .12vh rgba(255,255,255,.10), 0 2.1vh 5.9vh rgba(0,0,0,.5); }
.bct-op-pr .bct-op-item { height: 6.9vh; padding: 0 1.9vh; border-radius: 1.9vh; color: #fff; }
.bct-op-pr .bct-op-item .bct-ic { width: 2.6vh; height: 2.6vh; }
.bct-op-pr .bct-op-txt b { font-size: calc(2vh * var(--bct-escala-texto, 1)); }
.bct-op-pr .bct-op-txt small { font-size: calc(1.5vh * var(--bct-escala-texto, 1)); }
.bct-op-pr .bct-op-item.gpfocus { background: #fff; color: #17122c; box-shadow: 0 0 2.6vh rgba(255,120,200,.45); }

/* Opção ligada (ex.: jogo nos favoritos): ícone na cor de destaque do tema, também com foco */
.bct-op-on .bct-ic, .bct-op-on.gpfocus .bct-ic { color: var(--bct-destaque, #f5c518) !important; }
`;
