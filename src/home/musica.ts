// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Música do jogo focado na Home (só na Home), automática: o backend usa a música de tela inicial que vem
 * dentro do próprio jogo (PS4/PS5 sce_sys/snd0.at9, também dentro de .zar; PS3/PSP SND0.AT3), convertida
 * uma vez para .ogg e guardada em cache. Um arquivo do usuário em musicas/<appid>.<ext> tem prioridade.
 * Nada é baixado da internet.
 * Leve: um único <audio>; começa 1,5 s depois que o foco para (rolar a fila não dispara nada), entra e
 * sai com fade; para quando a Home sai da tela ou a janela some (jogo aberto).
 */
import { call } from "@decky/api";

const ATRASO_MS = 1500;
const VOLUME = 0.35;
const FADE_MS = 700;

const semMusica = new Set<number>();
const nomes = new Map<number, string>();
let audio: HTMLAudioElement | null = null;
let atual = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let fade: ReturnType<typeof setInterval> | null = null;
const cache = new Map<number, string>();

function rampa(alvo: number, fim?: () => void) {
  if (fade) clearInterval(fade);
  const a = audio;
  if (!a) return fim?.();
  const passos = 14;
  const delta = (alvo - a.volume) / passos;
  let n = 0;
  fade = setInterval(() => {
    n++;
    a.volume = Math.min(1, Math.max(0, a.volume + delta));
    if (n >= passos) {
      if (fade) clearInterval(fade);
      fade = null;
      a.volume = alvo;
      fim?.();
    }
  }, FADE_MS / passos);
}

async function tocar(id: number) {
  let url = cache.get(id);
  if (!url) {
    const r = await call<[number, string], { mime: string; b64: string } | null>("ler_musica", id, nomes.get(id) ?? "").catch(() => null);
    if (!r) {
      semMusica.add(id);
      return;
    }
    if (atual !== id) return;
    url = `data:${r.mime};base64,${r.b64}`;
    if (cache.size >= 6) cache.delete(cache.keys().next().value as number);
    cache.set(id, url);
  }
  if (atual !== id) return;
  audio ??= new Audio();
  audio.loop = true;
  audio.volume = 0;
  audio.src = url;
  try {
    await audio.play();
    rampa(VOLUME);
    ligarVigia();
  } catch {
    /* sem permissão de áudio: fica em silêncio */
  }
}

/** Ao abrir a Home de novo, procura outra vez (o usuário pode ter posto um arquivo novo em musicas/). */
export function esquecer(): void {
  semMusica.clear();
  cache.clear();
}

let naHome: () => boolean = () => true;
let vigia: ReturnType<typeof setInterval> | null = null;

/** A Home diz como saber se ela ainda está na tela; enquanto toca, confere a cada 1 s. */
export function vigiar(f: () => boolean): void {
  naHome = f;
}

function ligarVigia() {
  if (vigia) return;
  vigia = setInterval(() => {
    if (!audio || audio.paused) {
      if (vigia) clearInterval(vigia);
      vigia = null;
      return;
    }
    if (!naHome()) parar();
  }, 1000);
}

/** Foco mudou para o jogo `id` (0 = nenhum). */
export function focar(id: number, nome = ""): void {
  if (id) nomes.set(id, nome);
  if (id === atual) return;
  atual = id;
  if (timer) clearTimeout(timer);
  if (audio && !audio.paused) rampa(0, () => audio?.pause());
  if (!id || semMusica.has(id)) return;
  timer = setTimeout(() => void tocar(id), ATRASO_MS);
}

export function parar(): void {
  focar(0);
}

/** Diagnóstico (só leitura), usado nos testes pela sonda: estado do tocador. */
(globalThis as any).bctMusica = () => ({ atual, tocando: !!audio && !audio.paused, volume: audio?.volume ?? 0, semMusica: [...semMusica] });
