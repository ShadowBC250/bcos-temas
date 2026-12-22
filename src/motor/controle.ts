// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Estado do plugin e orquestração: carrega a config, aplica nas janelas, reage à criação de janelas,
 * desliga tudo, modo de segurança e diagnóstico.
 */
import { call } from "@decky/api";
import { aoCriarJanela, listarJanelas } from "./janelas";
import { aplicar, aplicarVars, estilosDeTerceiros, Relatorio, remover } from "./injetor";
import { ajustesDe, calcularVisual } from "./tokens";
import { atualizarTelas, desligarTelas } from "../home/rota";
import { marcarMenu } from "../home/menu";
import { desligarBiblioteca } from "../home/biblioteca";
import { desligarNexo } from "../home/nexo";
import { limparCache } from "./seletores";
import { buscarClasses } from "./classes";
import { limparCacheBase } from "./injetor";
import { CONFIG_PADRAO, Config, Janela } from "./tipos";

export type Diagnostico = {
  janelas: { janela: Janela; nome: string }[];
  relatorio: Relatorio;
  terceiros: number;
  steam: string;
  seguranca: boolean;
  ultimaAplicacaoMs: number;
};

let config: Config = CONFIG_PADRAO;
let seguranca = false;
let diag: Diagnostico = vazio();
let pararEvento: (() => void) | null = null;
let timerEstavel: ReturnType<typeof setTimeout> | null = null;
const ouvintes = new Set<() => void>();

function vazio(): Diagnostico {
  return {
    janelas: [], relatorio: { regras: { sp: 0, menu: 0, qam: 0 }, descartadas: 0, faltando: [] },
    terceiros: 0, steam: versaoSteam(), seguranca: false, ultimaAplicacaoMs: 0,
  };
}

function versaoSteam(): string {
  try {
    for (const r of listarJanelas()) {
      const m = /PACKAGE_CL=(\d+)/.exec(r.doc.location?.href ?? "");
      if (m) return m[1];
    }
  } catch {
    /* ok */
  }
  return "?";
}

function avisar() {
  ouvintes.forEach((f) => f());
}

export function assinar(f: () => void): () => void {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

export const obterConfig = () => config;
export const obterDiagnostico = () => diag;

/** Aplica o estado atual em todas as janelas (ou remove, se desligado). */
export function aplicarTudo(): void {
  const t0 = performance.now();
  const janelas = listarJanelas();
  const visual = config.ativo ? calcularVisual(config) : null;
  const rel: Relatorio = { regras: { sp: 0, menu: 0, qam: 0 }, descartadas: 0, faltando: [] };
  const faltando = new Set<string>();
  let terceiros = 0;
  for (const r of janelas) {
    if (!visual) {
      remover(r.doc);
      continue;
    }
    const b = aplicar(r.doc, r.janela, visual);
    rel.regras[r.janela] = b.regras;
    rel.descartadas += b.descartadas;
    b.faltando.forEach((f) => faltando.add(f));
    if (r.janela === "sp") terceiros = estilosDeTerceiros(r.doc);
  }
  const sp = janelas.find((r) => r.janela === "sp")?.doc ?? null;
  for (const r of janelas) {
    if (r.janela !== "menu") continue;
    try {
      marcarMenu(r.doc, sp, !!visual);
    } catch {
      /* topo do menu fica vazio */
    }
  }
  rel.faltando = [...faltando];
  try {
    const aj = ajustesDe(config);
    atualizarTelas(visual?.temaId ?? null, aj.home, aj.musica, aj.sons);
  } catch {
    /* telas próprias falharam: fica o Steam com as cores do tema */
  }
  diag = {
    ...diag, janelas: janelas.map(({ janela, nome }) => ({ janela, nome })), relatorio: rel, terceiros,
    seguranca, ultimaAplicacaoMs: Math.round(performance.now() - t0),
  };
  avisar();
}

/** Ajuste fino: só variáveis e atributos. */
function aplicarSoVars(): void {
  const visual = config.ativo ? calcularVisual(config) : null;
  if (!visual) return aplicarTudo();
  for (const r of listarJanelas()) aplicarVars(r.doc, visual);
  try {
    const aj = ajustesDe(config);
    atualizarTelas(visual.temaId, aj.home, aj.musica, aj.sons);
  } catch {
    /* ok */
  }
  avisar();
}

export async function mudar(patch: Partial<Config>, soVars = false): Promise<void> {
  const temaMudou = (patch.tema && patch.tema !== config.tema) || patch.ativo !== undefined ||
    (patch.customizado && patch.customizado.base !== config.customizado.base);
  config = { ...config, ...patch };
  if (patch.ativo) seguranca = false;
  if (soVars && !temaMudou) aplicarSoVars();
  else aplicarTudo();
  await call("gravar_config", config);
}

export async function desligarTudo(): Promise<void> {
  config = { ...config, ativo: false };
  for (const r of listarJanelas()) remover(r.doc);
  aplicarTudo();
  await call("gravar_config", config);
}

export async function iniciar(): Promise<void> {
  // Lê a configuração ANTES de contar a carga: o backend antigo desligava o tema no disco no modo de segurança.
  const salva = await call<[], Config | null>("ler_config");
  const guarda = await call<[], { seguranca: boolean }>("carga");
  if (salva && salva.versao === 1) config = { ...CONFIG_PADRAO, ...salva };
  seguranca = !!guarda?.seguranca;
  diag = { ...vazio(), seguranca };
  if (seguranca) {
    // Steam reiniciou várias vezes seguidas (ex.: falta de memória num emulador). Antes o tema ficava DESLIGADO
    // para sempre; agora a escolha do usuário é mantida no disco e o tema só espera 15 s para aplicar.
    if (salva && salva.versao === 1) void call("gravar_config", salva);
    await new Promise((r) => setTimeout(r, 15_000));
    seguranca = false;
    diag = { ...diag, seguranca: false };
  }
  aplicarTudo();
  pararEvento = aoCriarJanela(aplicarTudo);
  if (diag.relatorio.faltando.length)
    void buscarClasses().then((novas) => {
      if (!novas || encerrado) return;
      limparCache();
      limparCacheBase();
      aplicarTudo();
    });
  retentarFaltando(0);
  timerEstavel = setTimeout(() => void call("marcar_estavel"), 30_000);
}

/*
 * No boot o plugin pode carregar antes de o Steam ter montado alguns módulos (biblioteca, menu): as classes
 * ainda não existem e as regras delas saem. Enquanto faltar alguma, tenta de novo (5 s, 15 s, 30 s, 1 min, 2 min, 5 min).
 */
let encerrado = false;
let timerRetentar: ReturnType<typeof setTimeout> | null = null;
const ESPERAS = [5_000, 15_000, 30_000, 60_000, 120_000, 300_000];
function retentarFaltando(i: number): void {
  if (i >= ESPERAS.length) return;
  timerRetentar = setTimeout(() => {
    timerRetentar = null;
    if (!config.ativo || diag.relatorio.faltando.length === 0) return;
    limparCache();
    limparCacheBase();
    aplicarTudo();
    retentarFaltando(i + 1);
  }, ESPERAS[i]);
}

export function encerrar(): void {
  encerrado = true;
  pararEvento?.();
  if (timerEstavel) clearTimeout(timerEstavel);
  desligarTelas();
  desligarBiblioteca();
  desligarNexo();
  if (timerRetentar) clearTimeout(timerRetentar);
  for (const r of listarJanelas()) remover(r.doc);
}

// Diagnóstico pelo console/CDP (mesmo caminho do painel): bctMudar({ tema: "arena", variante: null, ativo: true })
(globalThis as any).bctMudar = (p: Partial<Config>) => mudar(p);
