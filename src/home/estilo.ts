// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Visual da Home própria. Medidas tiradas das referências do usuário e convertidas para vh/vw (a janela da
 * Big Picture tem 1500x844 px lógicos na BC). Só transform/opacity animam.
 */
export const CSS_HOME = String.raw`
.bct-hp { position: absolute; inset: 0; overflow: hidden; color: #fff; font-family: inherit; z-index: 1;
  -webkit-font-smoothing: antialiased; user-select: none; }
.bct-hp * { box-sizing: border-box; }
.bct-hp .bct-ic { width: 100%; height: 100%; display: block; }
.bct-hp-mola { flex: 1 1 auto; }
.bct-hp-hero { position: absolute; inset: 0; background: var(--bct-fundo, #000); }
.bct-hp-hero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.bct-hp-entra { animation: bct-hp-entra .45s ease-out both; }
@keyframes bct-hp-entra { from { opacity: 0; } to { opacity: 1; } }
@keyframes bct-hp-sobe { from { opacity: 0; transform: translateY(1.2vh); } to { opacity: 1; transform: none; } }
@keyframes bct-hp-pop { 0% { transform: scale(.94); } 60% { transform: scale(1.035); } 100% { transform: scale(1); } }
@keyframes bct-hp-brilho { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
.bct-hp-item { position: relative; flex: 0 0 auto; overflow: hidden; background: rgba(40, 42, 48, .9); }
.bct-hp-capa { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; display: block; }
.bct-hp-arte { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: inherit; background: #15171c; }
.bct-hp-arte-fundo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; }
.bct-hp-arte-nome { position: absolute; inset: 0; color: rgba(255,255,255,.75); }
.bct-hp-arte-capa { object-position: 50% 20%; }
.bct-hp-arte::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 55%); }
.bct-hp-arte-logo { position: absolute; z-index: 1; left: 50%; bottom: 9%; transform: translateX(-50%); max-width: 84%; max-height: 36%;
  object-fit: contain; filter: drop-shadow(0 .2vh .6vh rgba(0,0,0,.7)); }
.bct-hp-reflexo { position: absolute; inset: 0; z-index: 2; overflow: hidden; border-radius: inherit; pointer-events: none; }
.bct-hp-reflexo::before { content: ""; position: absolute; top: -20%; bottom: -20%; left: 0; width: 45%; opacity: 0;
  background: linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.38) 50%, rgba(255,255,255,0) 100%); transform: translateX(-130%) skewX(-12deg); }
.bct-sel .bct-hp-reflexo::before { animation: bct-hp-reflexo .85s cubic-bezier(.3,.6,.3,1) .12s both; }
@keyframes bct-hp-reflexo { 0% { opacity: 1; transform: translateX(-130%) skewX(-12deg); } 100% { opacity: 1; transform: translateX(260%) skewX(-12deg); } }
@keyframes bct-hp-respira { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
.bct-hp-capa-vazia { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  text-align: center; padding: 8%; font-size: calc(1.6vh * var(--bct-escala-texto, 1)); font-weight: 600; }
.bct-hp-bib { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1vh; }
.bct-hp-bib .bct-ic { width: 42%; height: auto; }

/* =============================== PS5 =============================== */
.bct-ps5 { background: #000; }
.bct-ps5-veu { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to bottom, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 26%),
              linear-gradient(to right, rgba(0,0,0,.6) 0%, rgba(0,0,0,.28) 35%, rgba(0,0,0,0) 60%),
              linear-gradient(to top, rgba(0,0,0,.7) 0%, rgba(0,0,0,0) 42%); }
.bct-ps5-topo { position: absolute; left: 4.8vw; right: 4.5vw; top: 3.2vh; height: 6.4vh; display: flex; align-items: center; gap: 1.2vw; }
.bct-ps5-aba { font-size: calc(3.1vh * var(--bct-escala-texto, 1)); font-weight: 400; color: rgba(255,255,255,.62); padding: .4vh 1.1vw; border-radius: 99px; margin-right: 2.2vw; transition: color .15s; }
.bct-ps5-aba.bct-on { color: #fff; font-weight: 600; }
.bct-ps5-aba.gpfocus { background: rgba(255,255,255,.16); color: #fff; }
.bct-ps5-ic { width: 5.4vh; height: 5.4vh; padding: 1vh; border-radius: 50%; color: #fff; margin-left: 2.6vw; transition: transform .15s; }
.bct-ps5-ic.gpfocus { background: #fff; color: #111; transform: scale(1.08); }
.bct-ps5-perfil { padding: 0; }
.bct-ps5-avatar { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; background: #2b2f3a; padding: 0; }
.bct-ps5-avatar img { width: 100%; height: 100%; object-fit: cover; }
.bct-ps5-avatar .bct-ic { padding: 18%; }
.bct-ps5-perfil.gpfocus .bct-ps5-avatar { box-shadow: 0 0 0 .35vh #fff; }
.bct-ps5-hora { font-size: calc(3.4vh * var(--bct-escala-texto, 1)); font-weight: 300; margin-left: 3.2vw; letter-spacing: .02em; font-variant-numeric: tabular-nums; }

.bct-ps5-janela { position: absolute; left: 0; right: 0; top: 11.4vh; height: 17vh; }
.bct-ps5-fila { position: absolute; top: 0; left: calc(8.8vw - 10.7vh); display: flex; align-items: flex-start; gap: .9vh;
  transform: translateX(calc((1 - var(--i)) * 10.7vh)); transition: transform .28s cubic-bezier(.2,.7,.2,1); }
.bct-ps5 .bct-hp-item { width: 9.8vh; height: 9.8vh; border-radius: 1.7vh; transition: width .2s ease, height .2s ease, border-radius .2s;
  box-shadow: 0 .5vh 1.2vh rgba(0,0,0,.45), inset 0 0 0 .1vh rgba(255,255,255,.08); }
.bct-ps5 .bct-hp-item.bct-sel { width: 16vh; height: 16vh; border-radius: 2.2vh; overflow: visible; background: transparent; }
.bct-ps5 .bct-hp-item.bct-sel .bct-hp-capa { border-radius: 2.2vh; }
.bct-ps5 .bct-hp-item.bct-sel { box-shadow: 0 1.6vh 3.4vh rgba(0,0,0,.6); }
.bct-ps5 .bct-hp-item.bct-sel::after { content: ""; position: absolute; inset: -.5vh; border-radius: 2.65vh; pointer-events: none;
  border: .3vh solid rgba(255,255,255,.96); box-shadow: 0 0 0 .1vh rgba(0,0,0,.35), 0 0 2.6vh .2vh rgba(255,255,255,.32), inset 0 0 1.2vh rgba(255,255,255,.12); }
.bct-ps5 .bct-hp-item.bct-sel::before { content: ""; position: absolute; inset: -1.4vh; border-radius: 3.4vh; pointer-events: none; z-index: -1;
  background: radial-gradient(closest-side, rgba(255,255,255,.22), rgba(255,255,255,0)); animation: bct-hp-respira 3s ease-in-out infinite; }
.bct-ps5 .bct-hp-item-bib { background: rgba(48,50,58,.85); color: #fff; }
.bct-ps5-nome { position: absolute; top: 22.6vh; left: calc(8.8vw + 16vh + 2.4vh); font-size: calc(2.75vh * var(--bct-escala-texto, 1)); font-weight: 400;
  letter-spacing: .01em; text-shadow: 0 1px 6px rgba(0,0,0,.5); white-space: nowrap; animation: bct-hp-sobe .3s ease-out both; }

.bct-ps5-info { position: absolute; left: 9vw; top: 54vh; height: 16vh; width: 32vw; display: flex; align-items: flex-end;
  animation: bct-hp-sobe .45s ease-out both; }
.bct-ps5-logo { max-width: 19vw; max-height: 10vh; object-fit: contain; object-position: left bottom; filter: drop-shadow(0 .3vh 1.2vh rgba(0,0,0,.6)) drop-shadow(0 0 .1vh rgba(255,255,255,.35)); }
.bct-ps5-titulo { font-size: calc(4.6vh * var(--bct-escala-texto, 1)); font-weight: 300; line-height: 1.05; text-shadow: 0 .3vh 1.5vh rgba(0,0,0,.6); }
.bct-ps5-sub { margin-top: 2.2vh; font-size: calc(2.6vh * var(--bct-escala-texto, 1)); font-weight: 300; color: rgba(255,255,255,.92); }
.bct-ps5-acoes { position: absolute; left: 9vw; top: 73vh; display: flex; gap: 1.1vw; align-items: center; }
.bct-ps5-jogar { width: 17.3vw; height: 6.7vh; border-radius: 99px; display: flex; align-items: center; justify-content: center;
  font-size: calc(2.7vh * var(--bct-escala-texto, 1)); font-weight: 500; background: rgba(70,72,82,.55); color: #fff; transition: transform .15s, background .15s; }
.bct-ps5-mais { width: 6.4vh; height: 6.4vh; border-radius: 50%; padding: 1.7vh; background: rgba(70,72,82,.55); color: #fff; transition: transform .15s; }
.bct-ps5-jogar.gpfocus, .bct-ps5-mais.gpfocus { background: #fff; color: #111; transform: scale(1.05); box-shadow: 0 0 2vh rgba(255,255,255,.3); }
.bct-ps5-selos { position: absolute; right: 9vw; top: 75.5vh; display: flex; gap: 1vw; }
.bct-ps5-selo { height: 5vh; padding: 0 1.3vw; border-radius: .8vh; background: rgba(0,0,0,.62); display: flex; align-items: center; gap: .7vw;
  font-size: calc(2vh * var(--bct-escala-texto, 1)); font-weight: 600; }
.bct-ps5-selo .bct-ic { width: 2.4vh; height: 2.4vh; }
.bct-ps5-cartoes { position: absolute; left: 9vw; right: 9vw; top: 85.5vh; display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.6vw; }
.bct-ps5-cartao { height: 20vh; border-radius: 1.4vh; background: rgba(30,31,37,.9); padding: 1.8vh 1.2vw; }
.bct-ps5-cartao-t { display: flex; align-items: center; gap: .6vw; font-size: calc(2.1vh * var(--bct-escala-texto, 1)); font-weight: 600; }
.bct-ps5-cartao-t .bct-ic { width: 2.6vh; height: 2.6vh; }
.bct-ps5-cartao-v { margin-top: 1vh; font-size: calc(1.9vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.7); }

/* =============================== XBOX =============================== */
.bct-xbox { background: #000; }
.bct-xbox-veu { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to bottom, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 20%),
              linear-gradient(to top, rgba(0,0,0,.72) 0%, rgba(0,0,0,.25) 35%, rgba(0,0,0,0) 55%); }
.bct-xbox-topo { position: absolute; left: 5.3vw; right: 5.5vw; top: 5vh; height: 7vh; display: flex; align-items: center; }
.bct-xbox-perfil { display: flex; align-items: center; gap: .9vw; padding: .5vh .6vw .5vh .3vw; border-radius: .6vh; }
.bct-xbox-perfil.gpfocus { box-shadow: 0 0 0 .35vh var(--bct-foco, #4ec94e); }
.bct-xbox-avatar { width: 5.4vh; height: 5.4vh; border-radius: 50%; overflow: hidden; background: #2b2d31; }
.bct-xbox-avatar img { width: 100%; height: 100%; object-fit: cover; }
.bct-xbox-avatar .bct-ic { padding: 18%; }
.bct-xbox-nome { font-size: calc(1.95vh * var(--bct-escala-texto, 1)); font-weight: 600; }
.bct-xbox-sub { font-size: calc(1.6vh * var(--bct-escala-texto, 1)); color: rgba(255,255,255,.75); margin-top: .2vh; }
.bct-xbox-icones { position: absolute; left: 50%; transform: translateX(-50%); display: flex; gap: 3.2vw; }
.bct-xbox-ic { width: 5vh; height: 5vh; padding: 1.05vh; border-radius: .6vh; color: #fff; transition: background .12s; }
.bct-xbox-ic.gpfocus { background: rgba(255,255,255,.18); box-shadow: 0 0 0 .3vh var(--bct-foco, #4ec94e); }
.bct-xbox-hora { margin-left: auto; font-size: calc(2.3vh * var(--bct-escala-texto, 1)); font-weight: 400; font-variant-numeric: tabular-nums; }

.bct-xbox-janela { position: absolute; left: 0; right: 0; top: 43vh; height: 27vh; }
.bct-xbox-fila { position: absolute; left: 5.1vw; bottom: 0; display: flex; align-items: flex-end; gap: 1.5vw;
  transform: translateX(calc(var(--i) * -1 * (14.3vh + 1.5vw))); transition: transform .26s cubic-bezier(.2,.7,.2,1); }
.bct-xbox .bct-hp-item { width: 14.3vh; height: 14.3vh; border-radius: .5vh; transition: width .18s ease, height .18s ease;
  box-shadow: 0 .6vh 1.4vh rgba(0,0,0,.5); }
.bct-xbox .bct-hp-item.bct-sel { width: 24.3vh; height: 24.3vh; overflow: visible; }
.bct-xbox .bct-hp-item .bct-hp-capa { border-radius: .5vh; }
.bct-xbox .bct-hp-item.bct-sel { box-shadow: 0 1.4vh 3vh rgba(0,0,0,.65); }
.bct-xbox .bct-hp-item.bct-sel::after { content: ""; position: absolute; inset: -.55vh; border-radius: 1vh; pointer-events: none; z-index: 3;
  border: .5vh solid var(--bct-foco, #4ec94e); box-shadow: 0 0 0 .12vh rgba(0,0,0,.55), inset 0 0 0 .12vh rgba(0,0,0,.45); }
.bct-xbox .bct-hp-item.bct-sel::before { content: ""; position: absolute; inset: -.6vh; border-radius: 1vh; pointer-events: none; z-index: -1;
  box-shadow: 0 0 3.2vh .4vh var(--bct-foco, #4ec94e); animation: bct-hp-respira 2.6s ease-in-out infinite; }
.bct-xbox .bct-hp-item-nome { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 5vh .9vw 1.3vh; font-size: calc(2.05vh * var(--bct-escala-texto, 1)); font-weight: 600;
  line-height: 1.22; letter-spacing: .005em; text-shadow: 0 .1vh .4vh rgba(0,0,0,.8);
  background: linear-gradient(to top, rgba(0,0,0,.88) 0%, rgba(0,0,0,.55) 45%, rgba(0,0,0,0) 100%); border-radius: 0 0 .5vh .5vh; opacity: 0;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bct-xbox .bct-hp-item.bct-sel .bct-hp-item-nome { opacity: 1; transition: opacity .2s .08s; }
.bct-xbox .bct-hp-item.bct-sel .bct-hp-arte-logo { opacity: 0; }
.bct-xbox .bct-hp-item-bib { background: rgba(38,40,44,.92); }
.bct-xbox .bct-hp-bib span { font-size: calc(1.8vh * var(--bct-escala-texto, 1)); }

.bct-xbox-cartoes { position: absolute; left: 5.3vw; right: 5.3vw; top: 72.5vh; height: 20vh; display: grid; grid-template-columns: repeat(4, 1fr); gap: 2vw; }
.bct-xbox-cartao { position: relative; overflow: hidden; border-radius: .6vh; background: rgba(38,40,44,.92); transition: transform .15s; }
.bct-xbox-cartao.gpfocus { box-shadow: 0 0 0 .45vh var(--bct-foco, #4ec94e); transform: scale(1.02); }
.bct-xbox-cartao-txt { position: absolute; left: 1.2vw; right: 1vw; bottom: 1.8vh; font-size: calc(2.2vh * var(--bct-escala-texto, 1)); font-weight: 400; display: flex; align-items: center; gap: .6vw; }
.bct-xbox-cartao-txt .bct-ic { width: 2.6vh; height: 2.6vh; }
.bct-xbox-colagem { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(4, 1fr); }
.bct-xbox-colagem img { width: 100%; height: 100%; object-fit: cover; }
.bct-xbox-c1::after, .bct-xbox-c3::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.82), rgba(0,0,0,0) 65%); }
.bct-xbox-c1 .bct-xbox-cartao-txt, .bct-xbox-c3 .bct-xbox-cartao-txt, .bct-xbox-c3 .bct-xbox-selo { z-index: 1; }
.bct-xbox-c2 { background: radial-gradient(120% 90% at 50% 40%, #1f7a2a 0%, #0f3f17 55%, #0a1f0d 100%); }
.bct-xbox-ondas { position: absolute; inset: 0; opacity: .35;
  background: repeating-linear-gradient(90deg, rgba(120,230,120,.7) 0 .25vw, transparent .25vw 1vw);
  -webkit-mask-image: radial-gradient(60% 45% at 50% 45%, #000, transparent); }
.bct-xbox-cartao-ic { position: absolute; left: 50%; top: 40%; width: 6vh; height: 6vh; transform: translate(-50%, -50%); }
.bct-xbox-cartao-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.bct-xbox-selo { position: absolute; left: 1.2vw; top: 1.6vh; display: flex; align-items: center; gap: .4vw; padding: .5vh .6vw;
  background: rgba(0,0,0,.6); border-radius: .4vh; font-size: calc(1.5vh * var(--bct-escala-texto, 1)); font-weight: 600; letter-spacing: .05em; }
.bct-xbox-selo .bct-ic { width: 1.9vh; height: 1.9vh; }
.bct-xbox-c4 { background: linear-gradient(135deg, #3a3d42 0%, #1b1c1f 100%); }
.bct-xbox-ic-grande { width: 9vh; height: 9vh; opacity: .85; }

/* =============================== SWITCH 2 =============================== */
.bct-sw { color: var(--bct-texto, #2a2a2a); }
.bct-sw-fundo { position: absolute; inset: 0; background: var(--bct-home-fundo, #ececec); }
.bct-sw-topo { position: absolute; left: 6.3vw; right: 4vw; top: 6vh; height: 7.5vh; display: flex; align-items: center; }
.bct-sw-avatar { width: 7.5vh; height: 7.5vh; border-radius: 50%; overflow: hidden; background: var(--bct-superficie, #fff);
  box-shadow: 0 0 0 .4vh var(--bct-superficie, #fff), 0 .4vh 1.2vh rgba(0,0,0,.18); }
.bct-sw-avatar img { width: 100%; height: 100%; object-fit: cover; }
.bct-sw-avatar .bct-ic { padding: 18%; color: var(--bct-texto-2, #666); }
.bct-sw-status { display: flex; align-items: center; gap: 1.1vw; font-size: calc(3.1vh * var(--bct-escala-texto, 1)); font-weight: 600; font-variant-numeric: tabular-nums; }
.bct-sw-status .bct-ic { width: 3.2vh; height: 3.2vh; }
.bct-sw-bateria { width: 4.6vh; height: 2.3vh; border: .3vh solid currentColor; border-radius: .6vh; position: relative; padding: .3vh; display: flex; }
.bct-sw-bateria::after { content: ""; position: absolute; right: -.75vh; top: 30%; width: .4vh; height: 40%; background: currentColor; border-radius: 0 .2vh .2vh 0; }
.bct-sw-bateria i { flex: 1; background: currentColor; border-radius: .2vh; }

.bct-sw-janela { position: absolute; left: 0; right: 0; top: 18vh; height: 40vh; }
.bct-sw-fila { position: absolute; left: 7.9vw; top: 0; display: flex; gap: 1.6vh;
  transform: translateX(calc(var(--i) * -1 * (36.5vh + 1.6vh))); transition: transform .3s cubic-bezier(.2,.75,.25,1); }
.bct-sw .bct-hp-item { width: 36.5vh; height: 36.5vh; border-radius: 1.9vh; background: var(--bct-superficie-2, #ddd);
  box-shadow: 0 .5vh 1.6vh rgba(0,0,0,.14); overflow: visible; transition: transform .2s; }
.bct-sw .bct-hp-item .bct-hp-capa { border-radius: 1.9vh; }
.bct-sw .bct-hp-item.bct-sel { animation: bct-hp-pop .32s ease-out; }
.bct-sw .bct-hp-item.bct-sel { box-shadow: 0 1.2vh 2.8vh rgba(0,0,0,.22); }
.bct-sw .bct-hp-item.bct-sel::before { content: ""; position: absolute; inset: -1vh; border-radius: 2.75vh; pointer-events: none; z-index: 3;
  background: linear-gradient(135deg, var(--bct-foco, #1e9bf0) 0%, #7fd3ff 35%, #9a8cff 70%, var(--bct-foco, #1e9bf0) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; padding: .55vh; }
.bct-sw .bct-hp-item.bct-sel::after { content: ""; position: absolute; inset: -1.1vh; border-radius: 2.85vh; pointer-events: none; z-index: -1;
  box-shadow: 0 0 3.4vh .5vh var(--bct-foco, #1e9bf0); animation: bct-hp-respira 2.2s ease-in-out infinite; }
.bct-hp-pilula { position: absolute; z-index: 4; left: 50%; top: calc(100% + 2vh); transform: translateX(-50%); max-width: 46vw;
  padding: 1vh 1.5vw; border-radius: 1vh; background: var(--bct-superficie, #fff); color: var(--bct-texto, #222);
  font-size: calc(2.3vh * var(--bct-escala-texto, 1)); font-weight: 700; white-space: nowrap; box-shadow: 0 .6vh 1.8vh rgba(0,0,0,.2); animation: bct-hp-sobe .25s ease-out both; }
.bct-hp-pilula span { display: block; overflow: hidden; text-overflow: ellipsis; }
.bct-hp-pilula::before { content: ""; position: absolute; left: 50%; top: -.8vh; width: 1.7vh; height: 1.7vh; background: inherit;
  transform: translateX(-50%) rotate(45deg); border-radius: .3vh; }
.bct-sw .bct-hp-item-bib { background: var(--bct-superficie, #fff); color: var(--bct-texto-2, #666); }

.bct-sw-doca { position: absolute; left: 50%; transform: translateX(-50%); top: 72vh; height: 12.5vh; padding: 0 2.2vw;
  display: flex; align-items: center; gap: 1.6vw; border-radius: 99px; background: var(--bct-superficie, #f7f7f7);
  box-shadow: 0 .3vh 1.2vh rgba(0,0,0,.08); }
.bct-sw-bt { position: relative; width: 8.6vh; height: 8.6vh; border-radius: 50%; padding: 2.1vh; color: var(--c);
  transition: transform .18s cubic-bezier(.3,1.6,.5,1), background .15s; }
.bct-sw-bt-cheio { background: var(--c); color: #fff; }
.bct-sw-bt.gpfocus { transform: translateY(-.6vh) scale(1.12); background: var(--bct-superficie, #fff);
  box-shadow: 0 0 0 .45vh var(--bct-foco, #1e9bf0), 0 .6vh 1.6vh rgba(0,0,0,.18); }
.bct-sw-bt-cheio.gpfocus { background: var(--c); }
.bct-sw-bt-nome { position: absolute; left: 50%; top: calc(100% + 1.6vh); transform: translateX(-50%); white-space: nowrap;
  font-size: calc(1.9vh * var(--bct-escala-texto, 1)); font-weight: 700; color: var(--bct-texto, #333); opacity: 0; transition: opacity .15s; pointer-events: none; }
.bct-sw-bt.gpfocus .bct-sw-bt-nome { opacity: 1; }

/* ---------------------------------------------------------------- Prisma: vidro flutuante (imitado, sem blur) */
.bct-pr { background: #0d0b1f; }
.bct-pr-nav, .bct-pr-col { position: absolute; inset: 0; }
.bct-pr-vidro { position: absolute; border-radius: 3.1vh;
  background: linear-gradient(155deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,.07) 40%, rgba(255,255,255,.05) 100%), rgba(30,26,60,.55);
  box-shadow: inset 0 .12vh 0 rgba(255,255,255,.28), inset 0 0 0 .12vh rgba(255,255,255,.10), 0 2.1vh 5.9vh rgba(0,0,0,.45); }
.bct-pr-hero { position: absolute; inset: 0; }
.bct-pr-hero .bct-hp-hero-img { object-position: 50% 30%; }
.bct-pr-tinta { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(60% 70% at 8% 85%, rgba(255,60,140,.5), transparent 70%), radial-gradient(45% 55% at 18% 95%, rgba(40,140,255,.5), transparent 70%),
    radial-gradient(50% 60% at 95% 10%, rgba(140,80,255,.3), transparent 70%), linear-gradient(90deg, rgba(13,11,31,.9) 0%, rgba(13,11,31,.5) 45%, rgba(13,11,31,.2) 100%); }
.bct-pr-doca { left: 1.7vw; top: 50%; transform: translateY(-50%); width: 8.8vh; padding: 1.7vh 0; display: flex; flex-direction: column; align-items: center; gap: 1.2vh; border-radius: 4.7vh; }
.bct-pr-ic { width: 5.9vh; height: 5.9vh; border-radius: 50%; display: grid; place-items: center; color: rgba(255,255,255,.8); transition: transform .12s, background .12s; }
.bct-pr-ic .bct-ic { width: 2.9vh; height: 2.9vh; }
.bct-pr-ic.bct-on { background: rgba(255,255,255,.18); color: #fff; }
.bct-pr-ic.gpfocus { background: #fff; color: #17122c; transform: scale(1.08); box-shadow: 0 0 2.6vh rgba(255,120,200,.55); }
.bct-pr-sep { width: 3.6vh; border-top: .12vh solid rgba(255,255,255,.18); margin: .4vh 0; }
.bct-pr-status { right: 2vw; top: 2.6vh; height: 5.5vh; padding: 0 1vh 0 2.4vh; display: flex; align-items: center; gap: 2vh; font-size: calc(2vh * var(--bct-escala-texto, 1)); font-weight: 600; border-radius: 99px; }
.bct-pr-status .bct-ic { width: 2.4vh; height: 2.4vh; }
.bct-pr-hora { font-variant-numeric: tabular-nums; }
.bct-pr-avatar { width: 3.8vh; height: 3.8vh; border-radius: 50%; overflow: hidden; background: linear-gradient(135deg,#ff4f9a,#6b5bff); display: grid; place-items: center; }
.bct-pr-avatar img { width: 100%; height: 100%; object-fit: cover; }
.bct-pr-avatar .bct-ic { width: 60%; height: 60%; }
.bct-pr-destaque { position: absolute; left: 9.3vw; top: 14vh; width: 44vw; animation: bct-hp-sobe .35s ease-out both; }
.bct-pr-logo { max-width: 30vw; max-height: 17vh; display: block; object-fit: contain; object-position: left bottom; filter: drop-shadow(0 .7vh 2vh rgba(0,0,0,.6)); }
.bct-pr-titulo { font-size: calc(5.9vh * var(--bct-escala-texto, 1)); font-weight: 800; line-height: 1.05; text-shadow: 0 .5vh 2vh rgba(0,0,0,.6); }
.bct-pr-selos { margin-top: 2.1vh; display: flex; gap: 1.2vh; }
.bct-pr-selos span { position: relative; height: 4vh; padding: 0 1.9vh; display: flex; align-items: center; gap: .8vh; font-size: calc(1.8vh * var(--bct-escala-texto, 1)); font-weight: 600; border-radius: 99px; }
.bct-pr-selos .bct-ic { width: 2vh; height: 2vh; }
.bct-pr-acoes { margin-top: 3.1vh; display: flex; gap: 1.7vh; }
.bct-pr-jogar, .bct-pr-mais { position: relative; height: 6.6vh; display: flex; align-items: center; justify-content: center; gap: 1.2vh; font-size: calc(2.3vh * var(--bct-escala-texto, 1)); font-weight: 700; border-radius: 99px; transition: transform .12s, box-shadow .12s; }
.bct-pr-jogar { padding: 0 3.6vh; background: #fff; color: #17122c; box-shadow: 0 1.2vh 3.6vh rgba(255,90,170,.35); }
.bct-pr-mais { width: 9.5vh; color: #fff; }
.bct-pr-jogar .bct-ic, .bct-pr-mais .bct-ic { width: 2.6vh; height: 2.6vh; }
.bct-pr-jogar.gpfocus, .bct-pr-mais.gpfocus { transform: scale(1.05); box-shadow: 0 0 0 .36vh #fff, 0 0 3.3vh rgba(255,120,200,.55); }
.bct-pr-mais.gpfocus { background: #fff; color: #17122c; }
.bct-pr-prateleira { left: 8.7vw; right: 2vw; bottom: 3.1vh; height: 31vh; padding: 2.1vh 2.8vh 0; overflow: hidden; }
.bct-pr-prat-cab { display: flex; justify-content: space-between; font-size: calc(1.8vh * var(--bct-escala-texto, 1)); font-weight: 700; color: rgba(255,255,255,.7); }
.bct-pr-prat-cab span:first-child { letter-spacing: .06em; text-transform: uppercase; }
.bct-pr-janela { position: absolute; left: 2.2vh; right: 0; top: 4.9vh; bottom: 0; overflow: hidden; }
.bct-pr-fila { position: absolute; left: .6vh; top: .7vh; display: flex; align-items: flex-end; gap: 2.1vh; height: 23.5vh;
  transform: translateX(calc(var(--i) * -1 * (14.2vh + 2.1vh))); transition: transform .3s cubic-bezier(.2,.75,.25,1); }
.bct-pr .bct-hp-item { width: 14.2vh; height: 19vh; border-radius: 2.4vh; background: rgba(255,255,255,.08); box-shadow: 0 1.2vh 2.8vh rgba(0,0,0,.45);
  transition: width .2s ease, height .2s ease; }
.bct-pr .bct-hp-item .bct-hp-arte, .bct-pr .bct-hp-item .bct-hp-capa { border-radius: 2.4vh; }
.bct-pr .bct-hp-item.bct-sel { width: 17.8vh; height: 22.5vh; overflow: visible; box-shadow: 0 0 0 .36vh #fff, 0 0 3.3vh rgba(255,120,200,.55), 0 1.4vh 3.6vh rgba(0,0,0,.5); }
.bct-pr .bct-hp-item-nome { position: absolute; z-index: 2; left: 0; right: 0; bottom: 0; padding: 3.1vh 1.2vh 1.1vh; font-size: calc(1.55vh * var(--bct-escala-texto, 1)); font-weight: 700; line-height: 1.2;
  border-radius: 0 0 2.4vh 2.4vh; background: linear-gradient(transparent, rgba(0,0,0,.85)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bct-pr .bct-hp-item-bib { color: #fff; box-shadow: inset 0 0 0 .12vh rgba(255,255,255,.2); }
.bct-pr .bct-hp-bib span { font-size: calc(1.6vh * var(--bct-escala-texto, 1)); font-weight: 700; text-align: center; padding: 0 1vh; }

/* ---------- ajustes do painel (0.7.1): fonte e cantos das capas valem também nas telas próprias */
.bct-hp, .bct-pj, .bct-pg, .bct-op-veu, [class*="bct-op-"], .bct-upj { font-family: var(--bct-fonte, inherit) !important; }
html:not([data-bct-capas="tema"]) .bct-hp-item, html:not([data-bct-capas="tema"]) .bct-hp-item .bct-hp-arte,
html:not([data-bct-capas="tema"]) .bct-pg-quadro { border-radius: var(--bct-raio-u, 1.6vh) !important; }
`;
