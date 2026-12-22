// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Nomes lógicos -> classes atuais do Steam.
 *
 * O CSS dos temas escreve `.%Modulo.Chave%`. O registro (temas/seletores.json, embutido em
 * gerado/temas.ts) diz, para cada nome lógico, as chaves que o módulo de classes do webpack precisa
 * ter (a primeira é a chave procurada). Uma regra com nome não resolvido é descartada inteira, para
 * nunca injetar seletor quebrado depois de uma atualização do Steam (docs/PLANO §1.4).
 */
import { findClassModule } from "@decky/ui";
import { SELETORES } from "../gerado/temas";
import { classeAchada } from "./classes";

const PLACEHOLDER = /%([A-Za-z0-9_]+)\.([A-Za-z0-9_]+)%/g;
const cache = new Map<string, string | null>();
const faltou = new Map<string, number>();

export function resolverNome(nome: string): string | null {
  if (cache.has(nome)) return cache.get(nome)!;
  const falhou = faltou.get(nome);
  if (falhou && Date.now() - falhou < 10_000) return null; // não varre os módulos de novo a cada chamada
  const chaves = SELETORES[nome];
  let classe: string | null = null;
  if (chaves && chaves.length) {
    try {
      // "!Chave" = o módulo NÃO pode ter a chave (o Steam tem módulos quase iguais, ex.: menu lateral com e sem jogo).
      const mod = findClassModule((m: any) => chaves.every((k) => (k.startsWith("!") ? !(m && k.slice(1) in m) : typeof m?.[k] === "string"))) as any;
      classe = mod?.[chaves[0]] ?? null;
    } catch {
      classe = null;
    }
  }
  classe ??= classeAchada(nome); // Steam novo: classe sem nome, achada pelo código (classes.ts)
  // Só guarda o que achou: no boot alguns módulos ainda não existem e serão procurados de novo depois.
  if (classe) cache.set(nome, classe);
  else faltou.set(nome, Date.now());
  return classe;
}

/** Troca os nomes lógicos pelas classes reais; devolve null se algum faltar. */
export function resolverSeletor(seletor: string, faltando: Set<string>): string | null {
  let ok = true;
  const out = seletor.replace(PLACEHOLDER, (_m, mod: string, chave: string) => {
    const nome = `${mod}.${chave}`;
    const c = resolverNome(nome);
    if (!c) {
      ok = false;
      faltando.add(nome);
      return "";
    }
    return CSS.escape(c);
  });
  return ok ? out : null;
}

export function limparCache(): void {
  cache.clear();
  faltou.clear();
}
