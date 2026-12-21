// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Versões instaladas pelo Nexo (contrato 1, seção 2b), nos "•••" da página do jogo:
 *   - "Trocar versão": lista das versões instaladas, a em uso marcada; escolher troca na hora (nada é apagado).
 *   - "Apagar versões antigas": caixas de marcar pelo controle; a em uso aparece desabilitada; confirma mostrando
 *     o espaço que libera (os saves acompanham a versão em uso: o Nexo os move ao atualizar/trocar).
 * Usa a mesma moldura e o mesmo CSS da janela de atualização (.bct-upj, Atualizar.tsx).
 */
import { Focusable } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { Botao, focar } from "./Home";
import { Ic } from "./icones";
import { Versao, apagarVersoes, consultarNexo, listarVersoes, textoRecusa, usarVersao } from "./nexo";
import { Jogo, Layout } from "./tipos";

export type ModoVersoes = "trocar" | "apagar";
type Fase = "carregando" | "lista" | "confirmar" | "rodando" | "fim";

const MOTIVOS: Record<string, string> = {
  ocupado: "O Nexo está ocupado com outra tarefa. Tente de novo em instantes.",
  jogo_aberto: "Feche o jogo antes.",
  sem_ponte: "O Nexo não respondeu. Tente de novo em instantes.",
  nexo_antigo: "Atualize o Nexo para usar esta opção.",
  nao_instalado: "Isto não está instalado pelo Nexo.",
  em_uso: "A versão em uso não pode ser apagada.",
};

export function tamanho(b: number): string {
  if (!(b > 0)) return "0 MB";
  if (b >= 1024 ** 3) return `${(b / 1024 ** 3).toFixed(1).replace(".", ",")} GB`;
  return `${Math.max(1, Math.round(b / 1024 ** 2))} MB`;
}

/** instalado_em: número = epoch em segundos (forma do Nexo); texto = ISO. */
function data(s?: string | number): string {
  if (s === undefined || s === null || s === "") return "";
  const d = typeof s === "number" ? new Date(s * 1000) : new Date(s);
  return isNaN(d.getTime()) ? "" : `instalada em ${d.toLocaleDateString("pt-BR")}`;
}

/** `inicial` só para a prévia local (desenha uma fase fixa). */
export function JanelaVersoes({ j, id, modo, layout, fechar, inicial }: { j: Jogo; id: string; modo: ModoVersoes; layout: Layout; fechar: () => void; inicial?: { fase: Fase; lista: Versao[]; marcadas?: string[] } }) {
  const [fase, setFase] = useState<Fase>(inicial?.fase ?? "carregando");
  const [lista, setLista] = useState<Versao[]>(inicial?.lista ?? []);
  const [marcadas, setMarcadas] = useState<Set<string>>(new Set(inicial?.marcadas ?? []));
  const [final, setFinal] = useState<{ ok: boolean; texto: string } | null>(null);
  const vivo = useRef(true);
  useEffect(() => () => void (vivo.current = false), []);

  const carregar = async () => {
    const r = await listarVersoes(id);
    if (!vivo.current) return;
    if (!r.ok) {
      const texto = await textoRecusa(r, MOTIVOS, "Não deu para ler as versões instaladas.");
      if (!vivo.current) return;
      setFinal({ ok: false, texto });
      setFase("fim");
      return;
    }
    setLista(r.versoes);
    setFase("lista");
  };
  useEffect(() => void (!inicial && carregar()), []);
  useEffect(() => focar(".bct-upj .bct-upj-0"), [fase]);

  const escolher = async (v: Versao) => {
    if (v.em_uso) return;
    setFase("rodando");
    const r = await usarVersao(id, v.tag);
    const recusa = r.ok ? "" : await textoRecusa(r, MOTIVOS, "Não deu para trocar a versão.");
    if (!vivo.current) return;
    setFinal(r.ok
      ? { ok: true, texto: `Agora vale a versão ${r.para || v.tag}. A outra continua instalada.` }
      : { ok: false, texto: recusa });
    setFase("fim");
    consultarNexo();
  };

  const alternar = (tag: string) => setMarcadas((m) => {
    const n = new Set(m);
    n.has(tag) ? n.delete(tag) : n.add(tag);
    return n;
  });

  const escolhidas = lista.filter((v) => marcadas.has(v.tag));
  const total = escolhidas.reduce((s, v) => s + v.bytes, 0);

  const apagar = async () => {
    setFase("rodando");
    const r = await apagarVersoes(id, escolhidas.map((v) => v.tag));
    const recusa = r.apagadas.length ? "" : await textoRecusa(r, MOTIVOS, "Nenhuma versão foi apagada.");
    if (!vivo.current) return;
    const n = r.apagadas.length;
    let texto = n
      ? `${n === 1 ? "1 versão apagada" : `${n} versões apagadas`}: ${tamanho(r.bytes)} liberados.`
      : recusa;
    if (n && r.recusadas.length) texto += ` ${r.recusadas.length} não pôde ser apagada.`;
    setFinal({ ok: n > 0, texto });
    setFase("fim");
    consultarNexo();
  };

  const titulo = modo === "trocar" ? "Trocar versão" : "Apagar versões antigas";

  return (
    <>
      <div className="bct-op-veu" />
      <Focusable className={`bct-upj bct-upj-${layout} bct-vr`} flow-children="column" onCancelButton={fase === "confirmar" ? () => setFase("lista") : fechar} onCancelActionDescription="Voltar">
        <div className="bct-upj-cab">{modo === "trocar" ? <Ic.trocar /> : <Ic.lixeira />}<b>{j.nome}</b></div>

        {(fase === "carregando" || fase === "rodando") && (
          <div className="bct-upj-txt">{fase === "carregando" ? "Lendo as versões instaladas..." : modo === "trocar" ? "Trocando a versão..." : "Apagando..."}</div>
        )}

        {fase === "lista" && (
          <>
            <div className="bct-upj-txt"><b>{titulo}</b>
              <small>{modo === "trocar" ? "Escolha a versão que vai ser usada. Nada é apagado." : "Marque as versões que quer apagar. A versão em uso não pode ser apagada."}</small>
            </div>
            <Focusable className="bct-vr-lista" flow-children="column">
              {lista.map((v, i) => {
                const desab = modo === "apagar" ? !v.apagavel : false;
                const icone = modo === "trocar" ? (v.em_uso ? <Ic.marcado /> : <Ic.caixa />) : marcadas.has(v.tag) ? <Ic.marcado /> : <Ic.caixa />;
                const sub = [v.em_uso ? "Em uso" : "", tamanho(v.bytes), data(v.instalado_em)].filter(Boolean).join(" · ");
                if (desab) return <div key={v.tag} className="bct-vr-item bct-vr-off">{icone}<span><b>{v.tag}</b><small>{sub}</small></span></div>;
                return (
                  <Botao key={v.tag} cls={`bct-vr-item ${i === 0 ? "bct-upj-0" : ""} ${v.em_uso ? "bct-vr-uso" : ""}`}
                    onClick={() => (modo === "trocar" ? escolher(v) : alternar(v.tag))} desc={modo === "trocar" ? "Usar" : "Marcar"}>
                    {icone}<span><b>{v.tag}</b><small>{sub}</small></span>
                  </Botao>
                );
              })}
              {!lista.length && <div className="bct-upj-txt"><small>Nenhuma versão encontrada.</small></div>}
            </Focusable>
            <Focusable className="bct-upj-bts" flow-children="row">
              {modo === "apagar" && escolhidas.length > 0 && (
                <Botao cls="bct-upj-bt bct-upj-pri" onClick={() => setFase("confirmar")} desc="Apagar">Apagar ({tamanho(total)})</Botao>
              )}
              <Botao cls={`bct-upj-bt ${lista.length ? "" : "bct-upj-0"}`} onClick={fechar} desc="Fechar">Fechar</Botao>
            </Focusable>
          </>
        )}

        {fase === "confirmar" && (
          <>
            <div className="bct-upj-txt">
              Apagar {escolhidas.length === 1 ? <b>{escolhidas[0].tag}</b> : <b>{escolhidas.length} versões</b>}? Vai liberar <b>{tamanho(total)}</b>.
              <small>Não dá para desfazer.</small>
            </div>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt bct-upj-0" onClick={() => setFase("lista")} desc="Voltar">Voltar</Botao>
              <Botao cls="bct-upj-bt bct-upj-pri" onClick={apagar} desc="Apagar">Apagar</Botao>
            </Focusable>
          </>
        )}

        {fase === "fim" && final && (
          <>
            <div className={`bct-upj-txt ${final.ok ? "bct-upj-ok" : "bct-upj-erro"}`}>{final.texto}</div>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt bct-upj-0 bct-upj-pri" onClick={fechar} desc="Fechar">OK</Botao>
            </Focusable>
          </>
        )}
      </Focusable>
    </>
  );
}

export const CSS_VERSOES = `
.bct-vr-lista { display: flex; flex-direction: column; gap: .6vh; max-height: 42vh; overflow-y: auto; margin: 1vh 0 1.6vh; }
.bct-vr-item { display: flex; align-items: center; gap: 1.4vh; padding: 1.1vh 1.6vh; border-radius: 1.4vh; text-align: left;
  background: rgba(255,255,255,.06); color: inherit; }
.bct-vr-item .bct-ic { width: calc(2.6vh * var(--bct-escala-texto, 1)); height: calc(2.6vh * var(--bct-escala-texto, 1)); flex: 0 0 auto; }
.bct-vr-item span { display: flex; flex-direction: column; min-width: 0; }
.bct-vr-item b { font-size: calc(2vh * var(--bct-escala-texto, 1)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bct-vr-item small { font-size: calc(1.5vh * var(--bct-escala-texto, 1)); opacity: .7; }
.bct-vr-item.gpfocus { background: var(--bct-foco, #fff); color: #111; }
.bct-vr-uso .bct-ic { color: var(--bct-destaque, #4ec94e); }
.bct-vr-item.gpfocus .bct-ic { color: inherit; }
.bct-vr-off { opacity: .45; }
`;
