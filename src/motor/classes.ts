// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Classes do Steam que perderam o nome (cliente de dezembro/2026, build 1797451042).
 *
 * O empacotador novo do Steam escreve as classes direto no código (`className:"abc-"`) e só alguns módulos
 * ainda têm a tabela nome -> classe que o findClassModule lê. Os componentes continuam iguais; então cada
 * classe é achada pelo trecho estável em volta dela (textos, ids e aria do próprio componente), lendo o
 * código que o Steam já carregou. Receita que não casa = nome sem classe, e a regra é descartada como antes.
 */

/** Um identificador (variável com a classe) ou a própria classe entre crases/aspas. */
const V = "([\\w$]+|[`\"'][\\w-]+[`\"'])";
const J = "\\(0,[\\w$]+\\.jsxs?\\)"; // (0,Y.jsx)
const Q = "[`\"']";

type Receita = { ancora: string; antes: number; depois: number; re: RegExp; nomes: string[] };

/** ancora = texto fixo procurado com indexOf (rápido); re = roda só na janela em volta; grupos -> nomes. */
export const RECEITAS: Receita[] = [
  { ancora: "closeModal:", antes: 160, depois: 10, nomes: ["Biblioteca.Raiz"],
    re: new RegExp(`className:${V},children:\\[${J}\\([\\w$]+,\\{collectionid:[\\w$]+,closeModal:`) },
  { ancora: "backgroundType:", antes: 0, depois: 700, nomes: ["Cartao.Capa", "Capa.Fundo"],
    re: new RegExp(`[\\w$]+\\(${V},[\\w$]+!==${Q}transparent${Q}&&${V}`) },
  { ancora: "aria-rowcount", antes: 0, depois: 80, nomes: ["Grade.Container"],
    re: new RegExp(`aria-rowcount${Q}:[\\w$]+,className:[\\w$]+\\(${V}`) },
  { ancora: "featureForParentalControl:", antes: 60, depois: 1100, nomes: ["Menu.Item", "Menu.Ativo", "Menu.Ponto", "Menu.Icone", "Menu.Rotulo"],
    re: new RegExp(`label:[\\w$]+,action:[\\w$]+,active:([\\w$]+),[^]*?=[\\w$]+\\(${V},\\1&&${V}[^]*?role:${Q}menuitem${Q}[^]*?className:${V},style:[^]*?className:${V},children:[^]*?className:${V},children:`) },
  { ancora: "#MainMenu_Title", antes: 900, depois: 0, nomes: ["Menu.Painel"],
    re: new RegExp(`menuOpen:([\\w$]+)\\}[^]*?=[\\w$]+\\(${V},\\1&&`) },
  { ancora: "GamepadMode", antes: 120, depois: 5, nomes: ["Topo.Barra"],
    re: new RegExp(`id:${Q}header${Q}[^{}]*?className:[\\w$]+\\(${V},${Q}GamepadMode`) },
  { ancora: "Footer", antes: 5, depois: 60, nomes: ["Rodape.Barra"],
    re: new RegExp(`id:${Q}Footer${Q},ref:[\\w$]+,className:[\\w$]+\\(${V}`) },
  { ancora: "quickaccess_tab_", antes: 260, depois: 0, nomes: ["Qam.Aba", "Qam.Selecionada"],
    re: new RegExp(`=[\\w$]+\\(${V},[\\w$]+&&${V},[^{}]*?\\.className\\)`) },
];

/** As duas versões antigas do menu (com e sem jogo aberto) viraram uma só. */
const IGUAIS: [string, string][] = ["Painel", "Item", "Ativo", "Ponto", "Icone", "Rotulo"].map((k) => [`MenuJ.${k}`, `Menu.${k}`]);

const achadas = new Map<string, string>();

export const classeAchada = (nome: string): string | null => achadas.get(nome) ?? null;

function valor(texto: string, v: string): string | null {
  if (/^[`"']/.test(v)) return v.slice(1, -1);
  const m = new RegExp("(?:^|[^\\w$.])" + v.replace(/\$/g, "\\$") + "=[`\"']([\\w-]+)[`\"']").exec(texto);
  return m ? m[1] : null;
}

/** Procura no código de um arquivo do Steam; devolve nome lógico -> classe. */
export function procurarClasses(texto: string, faltam: (nome: string) => boolean = () => true): Map<string, string> {
  const out = new Map<string, string>();
  for (const r of RECEITAS) {
    if (!r.nomes.some(faltam)) continue;
    for (let i = texto.indexOf(r.ancora), n = 0; i >= 0 && n < 400; i = texto.indexOf(r.ancora, i + r.ancora.length), n++) {
      const m = r.re.exec(texto.slice(Math.max(0, i - r.antes), i + r.ancora.length + r.depois));
      if (!m) continue;
      const vals = m.slice(m.length - r.nomes.length).map((v) => valor(texto, v)); // grupos auxiliares vêm antes
      if (vals.some((v) => !v)) continue;
      r.nomes.forEach((nome, k) => out.set(nome, vals[k]!));
      break;
    }
  }
  for (const [a, b] of IGUAIS) if (out.has(b)) out.set(a, out.get(b)!);
  return out;
}

/** Lê os arquivos que a página do Steam carregou até achar o que falta. true = achou alguma classe nova. */
export async function buscarClasses(): Promise<boolean> {
  const nomes = [...RECEITAS.flatMap((r) => r.nomes)];
  let novas = false;
  const urls = [...document.querySelectorAll('link[rel="modulepreload"], script[src]')]
    .map((e) => (e as HTMLLinkElement).href || (e as HTMLScriptElement).src)
    .filter((u) => u.startsWith(location.origin + "/") && /\.js(\?|$)/.test(u));
  for (const u of new Set(urls)) {
    if (nomes.every((n) => achadas.has(n))) break;
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      procurarClasses(await r.text(), (n) => !achadas.has(n)).forEach((v, k) => {
        if (!achadas.has(k)) {
          achadas.set(k, v);
          novas = true;
        }
      });
    } catch {
      /* arquivo não leu: segue sem ele */
    }
  }
  return novas;
}
