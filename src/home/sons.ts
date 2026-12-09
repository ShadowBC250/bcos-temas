// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Sons de navegação do tema. O Steam toca os sons da interface por
 * g_FriendsUIApp.m_AudioPlaybackManager.PlayAudioURL("/sounds/deck_ui_<nome>.wav") (visto na BC 06/12;
 * é o mesmo ponto que o plugin Audio Loader usa). Com o tema ligado, os sons de navegar/selecionar/voltar/
 * menu/aba/iniciar passam a ser os do tema; os outros (aviso, conquista, volume, teclado) seguem do Steam.
 *
 * Os sons do tema são SINTETIZADOS aqui (WebAudio), no espírito de cada console, sem copiar áudio de
 * ninguém (regra do projeto: nada de som/marca de console). O usuário troca qualquer um pondo um arquivo
 * em settings/bcos-temas/sons/<tema>/<nome>.ogg|mp3|wav (docs/SONS.md).
 */
import { call } from "@decky/api";
import { Layout } from "./tipos";

export type NomeSom = "navegar" | "selecionar" | "voltar" | "menu" | "aba" | "iniciar";

/** Som do Steam (deck_ui_<x>) -> som do tema. O que não está aqui toca o som original. */
const MAPA: Record<string, NomeSom> = {
  navigation: "navegar", tile_scroll: "navegar", slider_up: "navegar", slider_down: "navegar",
  default_activation: "selecionar", into_game_detail: "selecionar", show_modal: "selecionar",
  switch_toggle_on: "selecionar", switch_toggle_off: "voltar",
  out_of_game_detail: "voltar", hide_modal: "voltar",
  side_menu_fly_in: "menu", side_menu_fly_out: "menu",
  tab_transition_01: "aba", bumper_end_02: "aba",
  launch_game: "iniciar",
};

const VOLUME = 0.5;

// ---- síntese ----------------------------------------------------------------------------------
type Tom = { t?: number; f: number; f2?: number; d: number; v: number; onda?: OscillatorType; a?: number };
type Ruido = { t?: number; d: number; v: number; corte: number; corte2?: number; q?: number };
type Receita = { tons?: Tom[]; ruido?: Ruido[]; eco?: number };

/*
 * Receitas (próprias, só no espírito de cada console):
 *  ps5    = suave, vítreo, agudo e curto, com um pouco de eco (Nebulosa)
 *  xbox   = clique seco e firme, grave curto (Arena)
 *  switch = "pop" rápido e saltitante (Confete)
 */
const RECEITAS: Record<Layout, Record<NomeSom, Receita>> = {
  ps5: {
    navegar: { tons: [{ f: 2350, d: 0.07, v: 0.16, a: 0.002 }, { f: 4700, d: 0.035, v: 0.04 }], eco: 0.18 },
    selecionar: { tons: [{ f: 1318, d: 0.16, v: 0.2 }, { t: 0.055, f: 1976, d: 0.22, v: 0.17 }], eco: 0.25 },
    voltar: { tons: [{ f: 1568, d: 0.12, v: 0.16 }, { t: 0.05, f: 1046, d: 0.18, v: 0.14 }], eco: 0.2 },
    menu: { ruido: [{ d: 0.22, v: 0.12, corte: 900, corte2: 4200, q: 1.2 }], tons: [{ t: 0.04, f: 2093, d: 0.12, v: 0.06 }], eco: 0.2 },
    aba: { tons: [{ f: 1760, f2: 2093, d: 0.09, v: 0.13 }], eco: 0.15 },
    iniciar: { tons: [{ f: 659, d: 0.6, v: 0.14 }, { t: 0.08, f: 988, d: 0.6, v: 0.12 }, { t: 0.16, f: 1318, d: 0.8, v: 0.12 }], eco: 0.35 },
  },
  xbox: {
    navegar: { ruido: [{ d: 0.018, v: 0.22, corte: 3200, q: 0.8 }], tons: [{ f: 1150, f2: 900, d: 0.03, v: 0.12, onda: "triangle" }] },
    selecionar: { tons: [{ f: 620, f2: 420, d: 0.09, v: 0.3, onda: "triangle" }], ruido: [{ d: 0.02, v: 0.2, corte: 2500 }] },
    voltar: { tons: [{ f: 440, f2: 300, d: 0.09, v: 0.28, onda: "triangle" }], ruido: [{ d: 0.02, v: 0.16, corte: 1800 }] },
    menu: { ruido: [{ d: 0.12, v: 0.16, corte: 600, corte2: 2400, q: 1.5 }], tons: [{ f: 520, f2: 700, d: 0.08, v: 0.1, onda: "triangle" }] },
    aba: { ruido: [{ d: 0.025, v: 0.2, corte: 2200 }], tons: [{ f: 880, d: 0.04, v: 0.1, onda: "square", a: 0.001 }] },
    iniciar: { tons: [{ f: 220, f2: 330, d: 0.5, v: 0.22, onda: "triangle" }, { t: 0.1, f: 660, d: 0.6, v: 0.12 }], ruido: [{ d: 0.4, v: 0.08, corte: 400, corte2: 3000 }] },
  },
  switch: {
    navegar: { tons: [{ f: 950, f2: 1500, d: 0.045, v: 0.22, a: 0.001 }] },
    selecionar: { tons: [{ f: 1046, d: 0.07, v: 0.2, onda: "triangle" }, { t: 0.06, f: 1568, d: 0.12, v: 0.2, onda: "triangle" }] },
    voltar: { tons: [{ f: 1300, f2: 700, d: 0.08, v: 0.2, a: 0.001 }] },
    menu: { tons: [{ f: 700, f2: 1400, d: 0.1, v: 0.16 }, { t: 0.05, f: 1760, d: 0.08, v: 0.1, onda: "triangle" }] },
    aba: { tons: [{ f: 1200, f2: 1700, d: 0.05, v: 0.18 }] },
    iniciar: { tons: [{ f: 784, d: 0.12, v: 0.18, onda: "triangle" }, { t: 0.1, f: 1046, d: 0.12, v: 0.18, onda: "triangle" }, { t: 0.2, f: 1568, d: 0.35, v: 0.2, onda: "triangle" }] },
  },
  // Prisma: "vidro" — tons limpos e brilhantes com um pouco de eco, leves (sons próprios, sintetizados aqui)
  prisma: {
    navegar: { tons: [{ f: 2637, d: 0.05, v: 0.12, a: 0.001 }, { f: 3951, d: 0.03, v: 0.04 }], eco: 0.22 },
    selecionar: { tons: [{ f: 1568, d: 0.12, v: 0.17 }, { t: 0.05, f: 2349, d: 0.2, v: 0.15 }, { t: 0.1, f: 3136, d: 0.25, v: 0.08 }], eco: 0.3 },
    voltar: { tons: [{ f: 2093, f2: 1568, d: 0.12, v: 0.14 }], eco: 0.22 },
    menu: { tons: [{ f: 1175, f2: 1760, d: 0.14, v: 0.12 }, { t: 0.06, f: 2637, d: 0.12, v: 0.06 }], eco: 0.28 },
    aba: { tons: [{ f: 1976, f2: 2349, d: 0.07, v: 0.12 }], eco: 0.18 },
    iniciar: { tons: [{ f: 523, d: 0.5, v: 0.13 }, { t: 0.09, f: 784, d: 0.5, v: 0.12 }, { t: 0.18, f: 1175, d: 0.6, v: 0.12 }, { t: 0.27, f: 1568, d: 0.9, v: 0.1 }], eco: 0.4 },
  },
};

let ctx: AudioContext | null = null;
let ruidoBuf: AudioBuffer | null = null;

function audio(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function ruidoBranco(c: AudioContext): AudioBuffer {
  if (ruidoBuf) return ruidoBuf;
  const b = c.createBuffer(1, Math.floor(c.sampleRate * 0.5), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (ruidoBuf = b);
}

function envelope(g: GainNode, t0: number, v: number, d: number, a = 0.004) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
}

export function sintetizar(r: Receita, volume = VOLUME): void {
  const c = audio();
  const agora = c.currentTime + 0.005;
  const saida = c.createGain();
  saida.gain.value = volume;
  saida.connect(c.destination);
  if (r.eco) {
    const atraso = c.createDelay(1);
    atraso.delayTime.value = 0.09;
    const volta = c.createGain();
    volta.gain.value = r.eco;
    const filtro = c.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 3500;
    saida.connect(atraso);
    atraso.connect(filtro);
    filtro.connect(volta);
    volta.connect(atraso);
    volta.connect(c.destination);
  }
  let fim = 0;
  for (const tom of r.tons ?? []) {
    const t0 = agora + (tom.t ?? 0);
    const o = c.createOscillator();
    o.type = tom.onda ?? "sine";
    o.frequency.setValueAtTime(tom.f, t0);
    if (tom.f2) o.frequency.exponentialRampToValueAtTime(tom.f2, t0 + tom.d * 0.8);
    const g = c.createGain();
    envelope(g, t0, tom.v, tom.d, tom.a);
    o.connect(g).connect(saida);
    o.start(t0);
    o.stop(t0 + tom.d + 0.02);
    fim = Math.max(fim, (tom.t ?? 0) + tom.d);
  }
  for (const rz of r.ruido ?? []) {
    const t0 = agora + (rz.t ?? 0);
    const s = c.createBufferSource();
    s.buffer = ruidoBranco(c);
    const f = c.createBiquadFilter();
    f.type = rz.corte2 ? "bandpass" : "highpass";
    f.frequency.setValueAtTime(rz.corte, t0);
    if (rz.corte2) f.frequency.exponentialRampToValueAtTime(rz.corte2, t0 + rz.d);
    f.Q.value = rz.q ?? 0.7;
    const g = c.createGain();
    envelope(g, t0, rz.v, rz.d, 0.002);
    s.connect(f).connect(g).connect(saida);
    s.start(t0);
    s.stop(t0 + rz.d + 0.02);
    fim = Math.max(fim, (rz.t ?? 0) + rz.d);
  }
  setTimeout(() => saida.disconnect(), (fim + 1.5) * 1000);
}

// ---- arquivos do usuário ----------------------------------------------------------------------
let temaAtual = "";
let layoutAtual: Layout = "ps5";
let ligado = false;
const arquivos = new Map<NomeSom, AudioBuffer>();
let geracao = 0;

async function carregarArquivos(tema: string): Promise<void> {
  const minha = ++geracao;
  arquivos.clear();
  let lidos: Record<string, { mime: string; b64: string }> = {};
  try {
    lidos = (await call<[string], typeof lidos>("ler_sons", tema)) ?? {};
  } catch {
    return;
  }
  for (const [nome, { b64 }] of Object.entries(lidos)) {
    try {
      const bin = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
      const buf = await audio().decodeAudioData(bin.buffer);
      if (minha !== geracao) return; // trocou de tema no meio
      arquivos.set(nome as NomeSom, buf);
    } catch {
      /* arquivo que o navegador não lê: fica o som do tema */
    }
  }
}

export function tocar(nome: NomeSom): void {
  if (!ligado) return;
  try {
    const buf = arquivos.get(nome);
    if (buf) {
      const c = audio();
      const s = c.createBufferSource();
      s.buffer = buf;
      const g = c.createGain();
      g.gain.value = 0.9;
      s.connect(g).connect(c.destination);
      s.start();
      return;
    }
    sintetizar(RECEITAS[layoutAtual][nome]);
  } catch {
    /* sem áudio: segue em silêncio */
  }
}

// ---- gancho no Steam --------------------------------------------------------------------------
type Gerente = { PlayAudioURL: (url: string, ...r: unknown[]) => unknown; __bctOriginal?: Gerente["PlayAudioURL"] };

function gerente(): Gerente | null {
  try {
    return (globalThis as any).g_FriendsUIApp?.m_AudioPlaybackManager ?? null;
  } catch {
    return null;
  }
}

function nossoPlay(this: Gerente, url: string, ...resto: unknown[]) {
  const anterior = nossoPlay.anterior;
  if (ligado && typeof url === "string") {
    const m = /deck_ui_([a-z0-9_]+)\.wav/.exec(url);
    const nome = m ? MAPA[m[1]] : undefined;
    if (nome) {
      tocar(nome);
      return undefined;
    }
  }
  return anterior?.call(this, url, ...resto);
}
nossoPlay.anterior = null as Gerente["PlayAudioURL"] | null;

function enganchar(): void {
  const g = gerente();
  if (!g || g.PlayAudioURL === nossoPlay) return;
  nossoPlay.anterior = g.PlayAudioURL;
  g.PlayAudioURL = nossoPlay;
}

function desenganchar(): void {
  const g = gerente();
  if (g && g.PlayAudioURL === nossoPlay && nossoPlay.anterior) g.PlayAudioURL = nossoPlay.anterior;
  // Se outro plugin (Audio Loader) se pôs por cima do nosso, o nosso vira passagem: ligado=false.
}

/** Chamado a cada aplicação do tema. tema = id do tema (pasta dos arquivos); null = desligado. */
export function atualizarSons(tema: string | null, layout: Layout | null, ativo: boolean): void {
  const deve = !!tema && !!layout && ativo;
  if (!deve) {
    ligado = false;
    desenganchar();
    return;
  }
  layoutAtual = layout!;
  ligado = true;
  enganchar();
  if (tema !== temaAtual) {
    temaAtual = tema!;
    void carregarArquivos(tema!);
  }
}

/** Relê os arquivos (depois que o usuário trocou um som). */
export function recarregarSons(): void {
  if (temaAtual) void carregarArquivos(temaAtual);
}

// Diagnóstico pelo console/CDP: bctSons("navegar")
(globalThis as any).bctSons = (n?: NomeSom) => {
  if (n) tocar(n);
  return { ligado, temaAtual, layoutAtual, arquivos: [...arquivos.keys()], gancho: gerente()?.PlayAudioURL === nossoPlay };
};
