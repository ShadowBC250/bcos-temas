// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Jogos de emulador e central de atualizações (nexo-ponte, contrato 1, seção 2c). Só com o recurso "emuladores".
 *   - JanelaEmulador: "Trocar emulador" no "•••" do jogo. Só muda a escolha; nada é baixado nem apagado.
 *   - AvisoUpdates: pílula "N atualizações" no canto da Home; some quando não há nada.
 *   - TelaUpdates: lista do que tem versão nova (jogos e emuladores); A atualiza um por vez (JanelaAtualizar).
 */
import { Focusable } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { JanelaAtualizar, textoOpcao } from "./Atualizar";
import { Botao, Hero, focar } from "./Home";
import { Ic } from "./icones";
import { Emulado, Emulador, InfoUpdate, Progresso, TEXTO_SELO, consultarNexo, ehEmulador, lerProgresso, textoRecusa, usarEmulador, usePendentes } from "./nexo";
import { Jogo, Layout } from "./tipos";

const MOTIVOS: Record<string, string> = {
  ocupado: "O Nexo está ocupado com outra tarefa. Tente de novo em instantes.",
  jogo_aberto: "Feche o jogo antes de trocar o emulador.",
  nao_instalado: "Este emulador não está mais instalado.",
  desconhecido: "O Nexo não reconheceu este jogo ou emulador.",
  sem_ponte: "O Nexo não respondeu. Tente de novo em instantes.",
};

/** `inicial` só para a prévia local. */
export function JanelaEmulador({ j, e, layout, fechar, inicial }: { j: Jogo; e: Emulado; layout: Layout; fechar: () => void; inicial?: { ok: boolean; texto: string } }) {
  const [fase, setFase] = useState<"lista" | "rodando" | "fim">(inicial ? "fim" : "lista");
  const [final, setFinal] = useState<{ ok: boolean; texto: string } | null>(inicial ?? null);
  const vivo = useRef(true);
  useEffect(() => () => void (vivo.current = false), []);
  useEffect(() => focar(".bct-upj .bct-upj-0"), [fase]);
  const emUso = e.lista.some((m) => m.id === e.emulador) ? e.emulador : e.lista[0]?.id;

  const escolher = async (m: Emulador) => {
    if (m.id === e.emulador) return fechar();
    setFase("rodando");
    const r = await usarEmulador(e.jogo, m.id);
    const recusa = r.ok ? "" : await textoRecusa(r, MOTIVOS, "Não deu para trocar o emulador.");
    consultarNexo();
    if (!vivo.current) return;
    setFinal(r.ok
      ? { ok: true, texto: `${j.nome} agora abre no ${m.nome}.` }
      : { ok: false, texto: recusa });
    setFase("fim");
  };

  return (
    <>
      <div className="bct-op-veu" />
      <Focusable className={`bct-upj bct-upj-${layout} bct-vr`} flow-children="column" onCancelButton={fechar} onCancelActionDescription="Voltar">
        <div className="bct-upj-cab"><Ic.trocar /><b>{j.nome}</b></div>
        {fase === "rodando" && <div className="bct-upj-txt">Trocando o emulador...</div>}
        {fase === "lista" && (
          <>
            <div className="bct-upj-txt"><b>Trocar emulador</b>
              <small>{e.ausente ? "O emulador escolhido para este jogo foi desinstalado. Escolha outro." : e.existe ? "Escolha em qual emulador este jogo abre. Nada é apagado." : "O arquivo deste jogo não foi encontrado. A troca funciona, mas o jogo não vai abrir."}</small>
            </div>
            <Focusable className="bct-vr-lista" flow-children="column">
              {e.lista.map((m) => {
                const uso = m.id === e.emulador;
                return (
                  <Botao key={m.id} cls={`bct-vr-item ${m.id === emUso ? "bct-upj-0" : ""} ${uso ? "bct-vr-uso" : ""}`} onClick={() => void escolher(m)} desc={uso ? "Manter" : "Usar"}>
                    {uso ? <Ic.marcado /> : <Ic.caixa />}
                    <span><b>{m.nome}</b><small>{[uso ? "Em uso" : "", m.atual].filter(Boolean).join(" · ")}</small></span>
                    {m.nova && <em className="bct-em-up">{TEXTO_SELO}</em>}
                  </Botao>
                );
              })}
            </Focusable>
            <Focusable className="bct-upj-bts" flow-children="row">
              <Botao cls="bct-upj-bt" onClick={fechar} desc="Fechar">Fechar</Botao>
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

/** Pílula do canto da Home. Sem updates (ou sem o recurso), não desenha nada. */
export function AvisoUpdates({ layout, abrir }: { layout: Layout; abrir: () => void }) {
  const n = usePendentes().length;
  // A pílula some com o foco nela: devolve o foco ao jogo selecionado.
  const antes = useRef(n);
  useEffect(() => {
    if (antes.current && !n) focar(".bct-hp-item.bct-sel");
    antes.current = n;
  }, [n]);
  if (!n) return null;
  return (
    <Botao cls={`bct-aviso bct-aviso-${layout}`} onClick={abrir} desc="Ver atualizações">
      <Ic.baixar /><span>{n === 1 ? "1 atualização" : `${n} atualizações`}</span>
    </Botao>
  );
}

/** Tela cheia no lugar da Home (a Home não fica desenhada atrás: o foco do controle não escapa para ela). */
export function TelaUpdates({ layout, hero, fechar }: { layout: Layout; hero: string; fechar: () => void }) {
  const lista = usePendentes();
  const [aberto, setAberto] = useState<InfoUpdate | null>(null);
  const [p, setP] = useState<Progresso | null>(null);

  useEffect(() => void consultarNexo(), []);
  // Uma atualização pode estar rodando em segundo plano: mostra o andamento na linha dela.
  useEffect(() => {
    if (aberto) return;
    let parar = false;
    let rodava = false;
    const ler = async () => {
      const r = await lerProgresso();
      if (parar) return;
      const roda = !!r && !r.fim && !!r.id;
      setP(roda ? r : null);
      if (rodava && !roda) consultarNexo();
      rodava = roda;
    };
    void ler();
    const t = setInterval(ler, 2000);
    return () => {
      parar = true;
      clearInterval(t);
    };
  }, [aberto]);
  // Foco: no 1º item ao abrir, ao voltar da janela e quando a lista muda de tamanho.
  useEffect(() => void (!aberto && focar(".bct-at .bct-at-0")), [aberto, lista.length]);

  return (
    <div className={`bct-hp bct-at bct-at-${layout}`}>
      {layout === "switch" ? <div className="bct-sw-fundo" /> : <><Hero src={hero} cls="bct-at-hero" /><div className="bct-at-veu" /></>}
      <div className="bct-at-cab"><Ic.baixar /><b>Atualizações</b><span>{lista.length || ""}</span></div>
      {aberto ? (
        <JanelaAtualizar j={{ id: 0, nome: aberto.nome || aberto.id, capa: "", hero: "", logo: "", horas: 0, ultimo: 0 }} u={aberto} layout={layout} fechar={() => setAberto(null)} />
      ) : (
        <Focusable className="bct-at-lista" flow-children="column" onCancelButton={fechar} onCancelActionDescription="Voltar">
          {lista.map((u, i) => {
            const roda = p?.id === u.id;
            return (
              <Botao key={u.id} cls={`bct-at-item ${i === 0 ? "bct-at-0" : ""}`} onClick={() => setAberto(u)} desc={roda ? "Ver andamento" : "Atualizar"}>
                {ehEmulador(u.id) ? <Ic.ajustes /> : <Ic.controle />}
                <span className="bct-at-txt"><b>{u.nome || u.id}</b><small>{ehEmulador(u.id) ? "Emulador" : "Jogo"} · {textoOpcao(u)}</small></span>
                <em>{roda ? `Atualizando ${Math.round(Number(p?.pct) || 0)}%` : u.falta ? "Precisa de um arquivo" : "Atualizar"}</em>
              </Botao>
            );
          })}
          {!lista.length && (
            <>
              <div className="bct-at-vazio">Tudo atualizado.</div>
              <Botao cls="bct-at-item bct-at-0" onClick={fechar} desc="Voltar"><Ic.casa /><span className="bct-at-txt"><b>Voltar ao início</b></span></Botao>
            </>
          )}
        </Focusable>
      )}
    </div>
  );
}

export const CSS_EMULADORES = `
.bct-em-up { margin-left: auto; flex: 0 0 auto; font-style: normal; font-weight: 700; font-size: calc(1.5vh * var(--bct-escala-texto, 1)); padding: .4vh 1.2vh; border-radius: 99px;
  color: #fff; background: rgba(10,12,16,.78); border: .15vh solid var(--bct-foco, #2f8cff); }

.bct-aviso { display: flex; align-items: center; gap: 1vh; height: 5vh; padding: 0 2vh 0 1.6vh; flex: 0 0 auto; white-space: nowrap; border-radius: 99px;
  font-size: calc(1.9vh * var(--bct-escala-texto, 1)); font-weight: 600; color: #fff; background: rgba(255,255,255,.14); transition: transform .12s, background .12s; }
.bct-aviso .bct-ic { width: 2.5vh; height: 2.5vh; }
.bct-aviso.gpfocus { background: #fff; color: #111; transform: scale(1.04); }
.bct-aviso-xbox { margin-left: auto; border-radius: .6vh; }
.bct-aviso-xbox + .bct-xbox-hora { margin-left: 1.8vw; }
.bct-aviso-xbox.gpfocus { background: rgba(255,255,255,.18); color: #fff; transform: none; box-shadow: 0 0 0 .3vh var(--bct-foco, #4ec94e); }
.bct-aviso-switch { margin-right: 2vw; color: var(--bct-texto, #222); background: var(--bct-superficie, #fff); }
.bct-aviso-switch.gpfocus { background: var(--bct-foco, #1e9bf0); color: #fff; }
.bct-aviso-prisma { position: absolute; z-index: 3; right: 2vw; top: 9.4vh;
  background: linear-gradient(155deg, rgba(255,255,255,.2), rgba(255,255,255,.07) 60%), rgba(30,26,60,.72); }
.bct-aviso-prisma.gpfocus { background: #fff; color: #17122c; box-shadow: 0 0 2.6vh rgba(255,120,200,.55); }

.bct-at-veu { position: absolute; inset: 0; background: rgba(8,10,18,.84); }
.bct-at-xbox .bct-at-veu { background: rgba(16,17,19,.9); }
.bct-at-prisma .bct-at-veu { background: linear-gradient(155deg, rgba(52,28,92,.88), rgba(16,14,40,.93)); }
.bct-at-switch { color: var(--bct-texto, #222); }
.bct-at-cab { position: absolute; left: 14vw; top: 9vh; display: flex; align-items: center; gap: 1.8vh; font-size: calc(4vh * var(--bct-escala-texto, 1)); }
.bct-at-cab .bct-ic { width: 4.2vh; height: 4.2vh; }
.bct-at-cab span { opacity: .55; }
.bct-at-lista { position: absolute; left: 14vw; right: 14vw; top: 19vh; bottom: 9vh; padding: .8vh; overflow-y: auto; display: flex; flex-direction: column; gap: 1.2vh; }
.bct-at-item { display: flex; align-items: center; gap: 2.2vh; flex: 0 0 auto; padding: 2vh 2.6vh; border-radius: 1.6vh; background: rgba(255,255,255,.08); transition: background .12s; }
.bct-at-item .bct-ic { width: 3.6vh; height: 3.6vh; flex: 0 0 auto; }
.bct-at-txt { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
.bct-at-txt b { font-size: calc(2.4vh * var(--bct-escala-texto, 1)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bct-at-txt small { font-size: calc(1.8vh * var(--bct-escala-texto, 1)); opacity: .7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bct-at-item em { font-style: normal; flex: 0 0 auto; font-size: calc(1.9vh * var(--bct-escala-texto, 1)); font-weight: 700; }
.bct-at-vazio { font-size: calc(2.6vh * var(--bct-escala-texto, 1)); padding: 1vh .6vh 2vh; }
.bct-at-item.gpfocus { background: #fff; color: #111; }
.bct-at-xbox .bct-at-item { border-radius: .4vh; }
.bct-at-xbox .bct-at-item.gpfocus { background: rgba(255,255,255,.16); color: #fff; box-shadow: 0 0 0 .4vh var(--bct-foco, #4ec94e); }
.bct-at-switch .bct-at-item { background: var(--bct-superficie, #fff); }
.bct-at-switch .bct-at-item.gpfocus { background: var(--bct-superficie, #fff); color: inherit; box-shadow: 0 0 0 .5vh var(--bct-foco, #1e9bf0); }
.bct-at-prisma .bct-at-item { border-radius: 2.6vh; }
.bct-at-prisma .bct-at-item.gpfocus { color: #17122c; box-shadow: 0 0 2.6vh rgba(255,120,200,.45); }
`;
