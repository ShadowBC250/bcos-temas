// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Fase 4 da integração com o Nexo: "Atualizar (x → y)" nas opções da página do jogo abre esta janela.
 *   1. confirmação (versões, tempo estimado) — ou aviso se falta um arquivo que só o Nexo escolhe;
 *   2. barra de progresso (consulta a nexo-ponte a cada 1 s só enquanto a janela está aberta);
 *   3. resultado curto: "Atualizado (de → para)", "Atualização cancelada" ou o erro.
 * B fecha a janela a qualquer momento; a atualização continua em segundo plano (processo da ponte).
 */
import { Focusable } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { Botao, focar } from "./Home";
import { Ic } from "./icones";
import { InfoUpdate, Progresso, cancelarAtualizacao, consultarNexo, iniciarAtualizacao, lerProgresso, textoRecusa } from "./nexo";
import { Jogo, Layout } from "./tipos";

const ETAPAS: Record<string, string> = {
  verificando: "Verificando",
  baixando: "Baixando",
  extraindo: "Extraindo",
  preparando: "Preparando",
  remontando: "Montando o jogo",
  finalizando: "Finalizando",
};

const MOTIVOS: Record<string, string> = {
  ocupado: "Outra atualização já está em andamento. Espere ela terminar.",
  jogo_aberto: "Feche o jogo ou emulador antes de atualizar.",
  cancelado: "Atualização cancelada. A versão anterior continua valendo.",
  sem_ponte: "O Nexo não respondeu. Tente de novo em instantes.",
  nexo_antigo: "Atualize o Nexo para usar esta opção.",
  nao_instalado: "Isto não está instalado pelo Nexo.",
};

export type Fase = "confirmar" | "falta" | "rodando" | "fim";
type Inicial = { fase: Fase; p?: Progresso; final?: { ok: boolean; texto: string } };

/** Texto curto para a TV: a "msg" do Nexo pode ser longa. */
function curto(t: string | undefined, max = 110): string {
  if (!t) return "";
  const s = t.replace(/\s+/g, " ").trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

export function textoOpcao(u: InfoUpdate): string {
  return u.atual ? `${u.atual} → ${u.nova}` : `Versão ${u.nova}`;
}

/** `inicial` só para a prévia local (desenha uma fase fixa). */
export function JanelaAtualizar({ j, u, layout, fechar, inicial }: { j: Jogo; u: InfoUpdate; layout: Layout; fechar: () => void; inicial?: Inicial }) {
  const [fase, setFase] = useState<Fase>(inicial?.fase ?? (u.falta ? "falta" : "confirmar"));
  const [p, setP] = useState<Progresso | null>(inicial?.p ?? null);
  const [final, setFinal] = useState<{ ok: boolean; texto: string } | null>(inicial?.final ?? null);
  const [cancelando, setCancelando] = useState(false);
  // Só consulta depois que a ponte aceitou o pedido; e ignora o "fim" antigo (progresso() devolve a última tarefa).
  const [vigiar, setVigiar] = useState(inicial?.fase === "rodando");
  const antigo = useRef<string | null>(null);
  const tarefa = useRef<string | null>(null); // devolvida por atualizar(); todo evento de progresso() a traz
  const vivo = useRef(true);
  useEffect(() => () => void (vivo.current = false), []);

  // Já existe uma atualização deste jogo rodando (janela reaberta)? Vai direto para a barra.
  useEffect(() => {
    lerProgresso().then((r) => {
      if (vivo.current && r && r.id === u.id && !r.fim) {
        tarefa.current = r.tarefa ?? null;
        setP(r);
        setFase("rodando");
        setVigiar(true);
      }
    });
  }, []);

  // Foco no 1º botão a cada troca de fase.
  useEffect(() => focar(".bct-upj .bct-upj-0"), [fase]);

  // Barra: consulta 1x por segundo enquanto roda e a janela está aberta.
  useEffect(() => {
    if (fase !== "rodando" || !vigiar) return;
    let parar = false;
    const t = setInterval(async () => {
      const r = await lerProgresso();
      if (parar || !vivo.current || !r || r.id !== u.id) return;
      if (tarefa.current ? r.tarefa !== tarefa.current : r.fim && antigo.current && JSON.stringify(r) === antigo.current) return; // ainda é a tarefa anterior
      setP(r);
      if (r.fim) {
        parar = true;
        clearInterval(t);
        const ok = r.ok === true;
        const de = r.de || u.atual, para = r.para || u.nova;
        const texto = ok
          ? `Atualizado (${de ? `${de} → ` : ""}${para})`
          : MOTIVOS[r.motivo || ""] || curto(r.msg) || "A atualização não terminou. A versão anterior continua valendo.";
        setFinal({ ok, texto });
        setFase("fim");
        consultarNexo(); // o selo some (ou fica, se falhou)
      }
    }, 1000);
    return () => {
      parar = true;
      clearInterval(t);
    };
  }, [fase, vigiar]);

  const comecar = async () => {
    setFase("rodando");
    setP({ id: u.id, etapa: "verificando", pct: 0 });
    const ant = await lerProgresso();
    antigo.current = ant && ant.fim ? JSON.stringify(ant) : null;
    const r = await iniciarAtualizacao(u.id);
    if (!vivo.current) return;
    tarefa.current = r.tarefa ?? null;
    if (!r.ok) {
      const texto = await textoRecusa(r, MOTIVOS, "Não deu para começar a atualização.");
      if (!vivo.current) return;
      setFinal({ ok: false, texto });
      setFase("fim");
      return;
    }
    setVigiar(true);
  };

  const cancelar = async () => {
    setCancelando(true);
    await cancelarAtualizacao(u.id);
  };

  const pct = Math.max(0, Math.min(100, Math.round(Number(p?.pct) || 0)));
  const etapa = (p?.etapa && ETAPAS[p.etapa]) || "Atualizando";

  return (
    <>
      <div className="bct-op-veu" />
      <Focusable className={`bct-upj bct-upj-${layout}`} flow-children="column" onCancelButton={fechar} onCancelActionDescription="Fechar">
        <div className="bct-upj-cab"><Ic.baixar /><b>{j.nome}</b></div>

        {fase === "confirmar" && (
          <>
            <div className="bct-upj-txt">
              Atualizar de <b>{u.atual || "?"}</b> para <b>{u.nova}</b>?
              {u.min ? <small>Leva cerca de {u.min} min. Dá para fechar esta janela: a atualização continua.</small> : <small>Dá para fechar esta janela: a atualização continua.</small>}
            </div>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt bct-upj-0 bct-upj-pri" onClick={comecar} desc="Atualizar" inicial>Atualizar</Botao>
              <Botao cls="bct-upj-bt" onClick={fechar} desc="Fechar">Agora não</Botao>
            </Focusable>
          </>
        )}

        {fase === "falta" && (
          <>
            <div className="bct-upj-txt">
              A versão {u.nova} precisa de {curto(u.falta || "um arquivo", 80)}.
              <small>Escolha no Nexo (modo Desktop) e volte aqui.</small>
            </div>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt bct-upj-0 bct-upj-pri" onClick={fechar} desc="Fechar" inicial>OK</Botao>
            </Focusable>
          </>
        )}

        {fase === "rodando" && (
          <>
            <div className="bct-upj-txt">
              {cancelando ? "Cancelando…" : `${etapa}… ${pct}%`}
              <small>{curto(p?.texto, 90) || " "}</small>
            </div>
            <div className="bct-upj-barra"><i style={{ width: `${pct}%` }} /></div>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt bct-upj-0" onClick={fechar} desc="Fechar" inicial>Continuar em segundo plano</Botao>
              {!cancelando && <Botao cls="bct-upj-bt" onClick={cancelar} desc="Cancelar">Cancelar</Botao>}
            </Focusable>
          </>
        )}

        {fase === "fim" && final && (
          <>
            <div className={"bct-upj-txt " + (final.ok ? "bct-upj-ok" : "bct-upj-erro")}>{final.texto}</div>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt bct-upj-0 bct-upj-pri" onClick={fechar} desc="Fechar" inicial>OK</Botao>
            </Focusable>
          </>
        )}
      </Focusable>
    </>
  );
}

/** Janela central, no estilo de cada console (cores do tema por variável). */
export const CSS_ATUALIZAR = `
.bct-upj { position: absolute; z-index: 6; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 44vw; padding: 3vh 2vw 2.6vh;
  display: flex; flex-direction: column; gap: 2vh; color: #fff; background: #1c1e26; box-shadow: 0 2vh 6vh rgba(0,0,0,.6);
  animation: bct-op-entra .2s ease-out both; }
.bct-upj-cab { display: flex; align-items: center; gap: 1vw; font-size: calc(2.5vh * var(--bct-escala-texto, 1)); }
.bct-upj-cab .bct-ic { width: 3.4vh; height: 3.4vh; color: var(--bct-foco, #2f8cff); flex: 0 0 auto; }
.bct-upj-cab b { font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bct-upj-txt { font-size: calc(2.3vh * var(--bct-escala-texto, 1)); line-height: 1.35; }
.bct-upj-txt small { display: block; margin-top: .8vh; font-size: calc(1.7vh * var(--bct-escala-texto, 1)); opacity: .65; min-height: 1.7vh; }
.bct-upj-ok { color: #7ee08a; font-weight: 700; }
.bct-upj-erro { color: #ff9d8a; }
.bct-upj-barra { height: 1.1vh; border-radius: 99px; background: rgba(255,255,255,.14); overflow: hidden; }
.bct-upj-barra i { display: block; height: 100%; border-radius: inherit; background: var(--bct-foco, #2f8cff); transition: width .6s ease-out; }
.bct-upj-bts { display: flex; gap: 1vw; justify-content: flex-end; }
.bct-upj-bt { position: relative; height: 6vh; padding: 0 1.6vw; display: flex; align-items: center; font-size: calc(2vh * var(--bct-escala-texto, 1)); font-weight: 700;
  color: #fff; background: rgba(255,255,255,.09); transition: transform .12s, background .12s; }
.bct-upj-bt.gpfocus { background: #fff; color: #111; }

.bct-upj-ps5 { border-radius: 2vh; background: rgba(28,30,38,.94); box-shadow: 0 2vh 6vh rgba(0,0,0,.55), inset 0 0 0 .12vh rgba(255,255,255,.08); }
.bct-upj-ps5 .bct-upj-bt { border-radius: 99px; }
.bct-upj-ps5 .bct-upj-bt.gpfocus { box-shadow: 0 0 2.4vh rgba(255,255,255,.25); }

.bct-upj-xbox { border-radius: .4vh; background: #1d1f22; }
.bct-upj-xbox .bct-upj-bt { border-radius: .4vh; }
.bct-upj-xbox .bct-upj-bt.gpfocus { box-shadow: 0 0 0 .4vh var(--bct-foco, #4ec94e); }

.bct-upj-prisma { border-radius: 3.1vh; background: linear-gradient(155deg, rgba(255,255,255,.16), rgba(255,255,255,.05) 60%), rgba(30,26,60,.92);
  box-shadow: inset 0 .12vh 0 rgba(255,255,255,.28), inset 0 0 0 .12vh rgba(255,255,255,.1), 0 2vh 6vh rgba(0,0,0,.6); }
.bct-upj-prisma .bct-upj-bt { border-radius: 99px; }
.bct-upj-prisma .bct-upj-bt.gpfocus { box-shadow: 0 0 2.6vh rgba(255,120,200,.55); }

.bct-upj-switch { border-radius: 2.4vh; color: var(--bct-texto, #222); background: var(--bct-superficie, #fff); }
.bct-upj-switch .bct-upj-barra { background: rgba(127,127,127,.22); }
.bct-upj-switch .bct-upj-bt { border-radius: 99px; color: var(--bct-texto, #222); background: rgba(127,127,127,.14); }
.bct-upj-switch .bct-upj-bt.gpfocus { background: var(--bct-foco, #1e9bf0); color: #fff; }
.bct-upj-switch .bct-upj-ok { color: #1f9d4c; }
.bct-upj-switch .bct-upj-erro { color: #d64534; }
`;
