// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Fontes dos temas. Só fontes com licença livre (SIL OFL 1.1) — PRD §5. Arquivos em fontes/ (com a OFL),
 * embutidos em gerado/fontes.ts pelo compilador.
 *
 * Como troca a fonte sem CSS estrutural: a interface do Steam usa a família "Motiva Sans". O tema registra,
 * pela API FontFace de cada janela, faces com esse MESMO nome apontando para a fonte do tema (fonte variável,
 * todos os pesos). Faces registradas depois ganham das do Steam; nenhuma regra CSS nova, nenhum seletor.
 * Desligar = tirar as faces (document.fonts.delete) e o Steam volta à fonte dele na hora.
 */
import { FONTES_DADOS } from "../gerado/fontes";

export type Fonte = { nome: string; familia: string; dados: string | null; local?: string };

const STEAM = '"Motiva Sans", Arial, Helvetica, sans-serif';
const FAMILIAS_STEAM = ["Motiva Sans"];
const PESOS = ["100", "200", "300", "400", "500", "600", "700", "800", "900"];

export const FONTES: Record<string, Fonte> = {
  steam: { nome: "Padrão do Steam", familia: "inherit", dados: null },
  inter: { nome: "Inter", familia: `"Inter", ${STEAM}`, dados: FONTES_DADOS.inter ?? null },
  // Selawik (OFL, Microsoft) ainda não está embutida: usa a do sistema se houver; senão fica a do Steam.
  selawik: { nome: "Selawik", familia: `"Selawik", ${STEAM}`, dados: FONTES_DADOS.selawik ?? null, local: "Selawik" },
  nunito: { nome: "Nunito", familia: `"Nunito", ${STEAM}`, dados: FONTES_DADOS.nunito ?? null },
};

const buffers = new Map<string, ArrayBuffer>();
function buffer(id: string): ArrayBuffer | null {
  const f = FONTES[id];
  if (!f?.dados) return null;
  let b = buffers.get(id);
  if (!b) {
    const bin = atob(f.dados);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    b = u8.buffer;
    buffers.set(id, b);
  }
  return b;
}

type Doc = Document & { __bctFontes?: { id: string; faces: FontFace[] } };

/** Põe a fonte `id` no lugar da do Steam nesta janela (ou tira, com id null/"steam"). Idempotente. */
export function aplicarFonte(doc: Document, id: string | null): void {
  const d = doc as Doc;
  const atual = d.__bctFontes;
  if (atual && atual.id === id) return;
  if (atual) {
    for (const f of atual.faces) {
      try {
        d.fonts.delete(f);
      } catch {
        /* ok */
      }
    }
    d.__bctFontes = undefined;
  }
  if (!id || id === "steam") return;
  const W = (doc.defaultView ?? window) as unknown as { FontFace: typeof FontFace };
  const fonte = FONTES[id];
  const buf = buffer(id);
  const src: ArrayBuffer | string | null = buf ?? (fonte?.local ? `local("${fonte.local}")` : null);
  if (!src) return;
  const faces: FontFace[] = [];
  for (const familia of FAMILIAS_STEAM) {
    for (const peso of PESOS) {
      try {
        const face = new W.FontFace(familia, src as any, { weight: peso, style: "normal", display: "swap" });
        d.fonts.add(face);
        void face.load().catch(() => d.fonts.delete(face));
        faces.push(face);
      } catch {
        /* janela sem FontFace: fica a fonte do Steam */
      }
    }
  }
  d.__bctFontes = { id, faces };
}
