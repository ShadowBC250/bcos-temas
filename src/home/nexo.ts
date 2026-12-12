// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Integração OPCIONAL com o Nexo, pelo plugin separado "nexo-ponte" (contrato v1:
 * nexo-ponte/docs/CONTRATO.md). Fase 3: só leitura — disponivel(), mapa() e estado().
 *
 * Regras:
 *  - Sem a ponte, com a ponte sem Nexo, com Nexo antigo ou contrato diferente: não mostra nada e não loga erro.
 *  - O tema nunca fala com o Nexo direto; só com a ponte.
 *  - Consultas baratas (a ponte lê cache, sem rede): na partida (com atraso) e a cada 10 min.
 */
import { useEffect, useState } from "react";

export type InfoUpdate = { id: string; nome?: string; atual?: string; nova: string; falta?: string | null; min?: number };

const PONTE = "nexo-ponte";
const CONTRATO = 1;
const ATRASO_INICIAL = 20_000;
const INTERVALO = 10 * 60_000;
const LIMITE = 5_000;

let api: { call: (m: string, ...a: any[]) => Promise<any> } | null | undefined;
let porAppid = new Map<string, InfoUpdate>();
let idPorAppid = new Map<string, string>(); // todo jogo do Nexo (com ou sem update)
let recursos = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;
let ligado = false;
const ouvintes = new Set<() => void>();

/** Liga numa API do Decky para OUTRO plugin (mesma conexão que o @decky/api usa para o próprio plugin). */
function ponte() {
  if (api !== undefined) return api;
  try {
    const init = (window as any).__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
    let a: any = null;
    try {
      a = init?.connect(2, PONTE);
    } catch {
      a = init?.connect(1, PONTE);
    }
    api = a && typeof a.call === "function" ? a : null;
  } catch {
    api = null;
  }
  return api;
}

function chamar<T>(metodo: string, ...args: any[]): Promise<T | null> {
  const p = ponte();
  if (!p) return Promise.resolve(null);
  return new Promise((ok) => {
    const t = setTimeout(() => ok(null), LIMITE);
    p.call(metodo, ...args).then(
      (r: T) => (clearTimeout(t), ok(r ?? null)),
      () => (clearTimeout(t), ok(null)),
    );
  });
}

function trocar(novo: Map<string, InfoUpdate>, forcar = false) {
  const igual = !forcar && novo.size === porAppid.size && [...novo].every(([k, v]) => porAppid.get(k)?.nova === v.nova);
  porAppid = novo;
  if (!igual) ouvintes.forEach((f) => { try { f(); } catch { /* ok */ } });
}

/** Lê a ponte uma vez. Qualquer falha = sem tags. */
export async function consultarNexo(): Promise<void> {
  const novo = new Map<string, InfoUpdate>();
  const ids = new Map<string, string>();
  let rec = new Set<string>();
  try {
    const d = await chamar<any>("disponivel");
    if (d && d.disponivel === true && Number(d.versao_contrato) === CONTRATO) {
      rec = new Set(Array.isArray(d.recursos) ? d.recursos.filter((x: any) => typeof x === "string") : ["atualizar"]);
      const [mapa, est] = await Promise.all([chamar<any>("mapa"), chamar<any>("estado")]);
      // mapa(): {appid: id} — aceita também {mapa: {...}} (forma do nexo-cli)
      const m = mapa && typeof mapa === "object" ? (mapa.mapa && typeof mapa.mapa === "object" ? mapa.mapa : mapa) : null;
      const jogos = est && typeof est === "object" && Number(est.versao_contrato ?? CONTRATO) === CONTRATO ? est.jogos : null;
      if (m && jogos && typeof jogos === "object") {
        for (const [appid, id] of Object.entries(m)) {
          if (typeof id !== "string" || !/^-?\d+$/.test(appid)) continue;
          // shortcuts.vdf guarda o appid com sinal (int32); o Steam usa sem sinal
          const chave = appid.startsWith("-") ? String(Number(appid) >>> 0) : appid;
          if (/^[A-Za-z0-9._+-]{1,120}$/.test(id)) ids.set(chave, id);
          const j = jogos[id];
          if (!j || typeof j.nova !== "string" || !j.nova) continue;
          novo.set(chave, {
            id,
            nome: typeof j.nome === "string" ? j.nome : undefined,
            atual: typeof j.atual === "string" ? j.atual : undefined,
            nova: j.nova,
            falta: typeof j.falta_arquivo === "string" ? j.falta_arquivo : null,
            min: typeof j.min_estimados === "number" && j.min_estimados > 0 ? j.min_estimados : undefined,
          });
        }
      }
    }
  } catch {
    /* sem tags */
  }
  const mudouIds = ids.size !== idPorAppid.size || [...ids].some(([k, v]) => idPorAppid.get(k) !== v) || [...rec].join() !== [...recursos].join();
  idPorAppid = ids;
  recursos = rec;
  trocar(novo, mudouIds);
}

function ciclo(espera: number) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(async () => {
    timer = null;
    if (!ligado) return;
    await consultarNexo();
    if (ligado) ciclo(INTERVALO);
  }, espera);
}

export function ligarNexo(): void {
  if (ligado) return;
  ligado = true;
  ciclo(ATRASO_INICIAL);
}

export function desligarNexo(): void {
  ligado = false;
  if (timer) clearTimeout(timer);
  timer = null;
  idPorAppid = new Map();
  recursos = new Set();
  trocar(new Map(), true);
}

/** Update pendente para este appid (Steam ou atalho, número sem sinal), ou null. */
export function updateDe(appid: number | string | null | undefined): InfoUpdate | null {
  if (appid == null) return null;
  return porAppid.get(String(appid)) ?? null;
}

export function aoMudarNexo(f: () => void): () => void {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

/** Hook React: re-renderiza quando o estado da ponte muda. */
export function useUpdate(appid: number | null | undefined): InfoUpdate | null {
  const [, setN] = useState(0);
  useEffect(() => aoMudarNexo(() => setN((n) => n + 1)), []);
  return updateDe(appid);
}

/* ---------------------------------------------------------------- Fase 4: atualizar pela TV */
export type Progresso = { id?: string; etapa?: string; pct?: number; texto?: string; fim?: boolean; ok?: boolean; msg?: string; motivo?: string; de?: string; para?: string; tarefa?: string; inicio?: number };

/** Pede à ponte para atualizar (idempotente: se já estiver rodando, responde ok com "em_andamento"). */
export async function iniciarAtualizacao(id: string): Promise<{ ok: boolean; motivo?: string; msg?: string; tarefa?: string }> {
  const r = await chamar<any>("atualizar", id);
  if (!r || typeof r !== "object") return { ok: false, motivo: "sem_ponte" };
  const txt = (v: any) => (typeof v === "string" && v ? v : undefined);
  return { ok: r.ok === true, motivo: txt(r.motivo), msg: txt(r.msg), tarefa: txt(r.tarefa) };
}

/** Último evento da tarefa atual (ou da última). null = ponte não respondeu. */
export async function lerProgresso(): Promise<Progresso | null> {
  const r = await chamar<any>("progresso");
  return r && typeof r === "object" ? (r as Progresso) : null;
}

export async function cancelarAtualizacao(id: string): Promise<boolean> {
  const r = await chamar<any>("cancelar", id);
  return !!(r && r.ok === true);
}

/** Texto do selo (o mesmo nos três temas). */
export const TEXTO_SELO = "Update";

/** Selo "Update": o mesmo nas três telas (Home, página do jogo, Biblioteca). Cor de foco do tema. */
export const CSS_SELO = `
.bct-up { position: absolute; z-index: 3; top: 8px; right: 8px; pointer-events: none;
  display: flex; align-items: center; gap: 5px; padding: 3px 9px 3px 7px; border-radius: 999px;
  font-size: 12px; line-height: 1.2; font-weight: 700; letter-spacing: .02em; white-space: nowrap;
  color: #fff; background: rgba(10,12,16,.78); border: 1px solid var(--bct-foco, #2f8cff); box-shadow: 0 2px 6px rgba(0,0,0,.45); }
.bct-up::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--bct-foco, #2f8cff); flex: 0 0 auto; }
`;

/** Só para o teste local: injeta um estado sem ponte. */
export const _testeNexo = { trocar: (m: Record<string, InfoUpdate>) => trocar(new Map(Object.entries(m))), consultarNexo, ponte: (a: any) => void (api = a) };

/* ---------------------------------------------------------------- Versões instaladas (contrato 1, seção 2b) */
export type Versao = { tag: string; em_uso: boolean; bytes: number; instalado_em?: string | number; apagavel: boolean; motivo: string | null };

/** id do Nexo deste appid, só se a ponte tiver o recurso "versoes". */
export function nexoIdVersoes(appid: number | string | null | undefined): string | null {
  if (appid == null || !recursos.has("versoes")) return null;
  return idPorAppid.get(String(appid)) ?? null;
}

/** Hook: id do Nexo para "Trocar versão"/"Apagar versões antigas" (null = esconde as opções). */
export function useNexoVersoes(appid: number | null | undefined): string | null {
  const [, setN] = useState(0);
  useEffect(() => aoMudarNexo(() => setN((n) => n + 1)), []);
  return nexoIdVersoes(appid);
}

const tagOk = (t: any) => typeof t === "string" && /^[A-Za-z0-9._+-]{1,120}$/.test(t);

export async function listarVersoes(id: string): Promise<{ atual?: string; versoes: Versao[] } | null> {
  const r = await chamar<any>("versoes", id);
  if (!r || typeof r !== "object" || !Array.isArray(r.versoes)) return null;
  const versoes = r.versoes.filter((v: any) => v && tagOk(v.tag)).map((v: any) => ({
    tag: v.tag, em_uso: v.em_uso === true, bytes: Number(v.bytes) || 0,
    instalado_em: typeof v.instalado_em === "string" || typeof v.instalado_em === "number" ? v.instalado_em : undefined,
    apagavel: v.apagavel === true && v.em_uso !== true, motivo: typeof v.motivo === "string" ? v.motivo : null,
  }));
  return { atual: typeof r.atual === "string" ? r.atual : undefined, versoes };
}

export async function usarVersao(id: string, tag: string): Promise<{ ok: boolean; motivo?: string; msg?: string; de?: string; para?: string }> {
  const r = await chamar<any>("usar_versao", id, tag);
  if (!r || typeof r !== "object") return { ok: false, motivo: "sem_ponte" };
  return { ok: r.ok === true, motivo: r.motivo, msg: r.msg, de: r.de, para: r.para };
}

export async function apagarVersoes(id: string, tags: string[]): Promise<{ ok: boolean; apagadas: string[]; bytes: number; recusadas: { tag: string; motivo: string }[]; motivo?: string; msg?: string }> {
  const r = await chamar<any>("apagar_versoes", id, tags.filter(tagOk));
  if (!r || typeof r !== "object") return { ok: false, apagadas: [], bytes: 0, recusadas: [], motivo: "sem_ponte" };
  return {
    ok: r.ok === true, apagadas: Array.isArray(r.apagadas) ? r.apagadas : [], bytes: Number(r.bytes) || 0,
    recusadas: Array.isArray(r.recusadas) ? r.recusadas : [], motivo: r.motivo, msg: r.msg,
  };
}
