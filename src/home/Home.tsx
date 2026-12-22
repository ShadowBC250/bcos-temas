// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Home própria de cada tema, desenhada a partir das referências do usuário (06/12/2026):
 *   ps5    — abas "Jogos/Mídia" e ícones no topo; fila de ícones quadrados arredondados pequenos no alto, o
 *            focado bem maior com contorno branco; nome ao lado; arte em tela cheia; logo, "Jogar", "…",
 *            selos de tempo e cartões espiando no pé.
 *   xbox   — perfil no canto, ícones no centro do topo, relógio à direita; arte em tela cheia; fila embaixo
 *            com o bloco focado grande (nome dentro) e contorno verde; linha de cartões largos.
 *   switch — fundo claro (ou escuro) liso; avatar e hora no topo; nome do jogo em azul acima; fila de
 *            quadrados grandes arredondados; barra de ícones redondos coloridos embaixo.
 * Leveza: só transform/opacity animam; nenhuma imagem extra além das do próprio Steam; nenhum timer
 * além do relógio (30 s).
 */
import { findSP, Focusable } from "@decky/ui";
import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import { Ic } from "./icones";
import { AvisoUpdates, TelaUpdates } from "./Emuladores";
import { TEXTO_SELO, useUpdate } from "./nexo";
import { Contexto, Jogo, Layout } from "./tipos";

/**
 * Ao abrir a tela, o Steam foca o primeiro botão que acha (a aba do topo). Aqui o foco vai para o item
 * indicado (o jogo selecionado), como nos consoles. Visto na BC em 06/12.
 */
/** Põe o foco do controle num elemento da Big Picture (depois de ele aparecer). */
export function focar(seletor: string, atraso = 60): void {
  setTimeout(() => {
    try {
      const doc: Document = findSP()?.document ?? document;
      (doc.querySelector(seletor) as HTMLElement | null)?.focus();
    } catch {
      /* sem foco automático */
    }
  }, atraso);
}

export function useFocoInicial(seletor: string) {
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        // O componente roda no contexto compartilhado, mas é desenhado na janela da Big Picture.
        const doc: Document = findSP()?.document ?? document;
        const el = doc.querySelector(seletor) as HTMLElement | null;
        el?.focus();
      } catch {
        /* sem foco automático */
      }
    }, 60);
    return () => clearTimeout(t);
  }, []);
}

export function useRelogio(): string {
  const fmt = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const [h, setH] = useState(fmt);
  useEffect(() => {
    const t = setInterval(() => setH(fmt()), 30_000);
    return () => clearInterval(t);
  }, []);
  return h;
}

export function quando(ultimo: number): string {
  if (!ultimo) return "Ainda não jogado";
  const dias = Math.floor((Date.now() / 1000 - ultimo) / 86400);
  if (dias <= 0) return "Jogado hoje";
  if (dias === 1) return "Jogado ontem";
  if (dias < 30) return `Jogado há ${dias} dias`;
  return "Jogado em " + new Date(ultimo * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function horas(j: Jogo): string {
  return j.horas >= 1 ? `${j.horas.toLocaleString("pt-BR")} h` : `${Math.round(j.horas * 60)} min`;
}

export function esconder(e: { currentTarget: HTMLImageElement }) {
  e.currentTarget.style.visibility = "hidden";
}

/** Arte de fundo: a nova entra por cima da anterior (só opacity). */
export function Hero({ src, cls }: { src: string; cls: string }) {
  const ant = useRef<string>("");
  const atual = useRef<string>("");
  if (src !== atual.current) {
    ant.current = atual.current;
    atual.current = src;
  }
  return (
    <div className={`bct-hp-hero ${cls}`}>
      {ant.current && <img key={"a" + ant.current} src={ant.current} className="bct-hp-hero-img" onError={esconder} />}
      {src && <img key={"b" + src} src={src} className="bct-hp-hero-img bct-hp-entra" onError={esconder} />}
    </div>
  );
}

/**
 * Card quadrado: o Steam só tem capa em pé (600x900) e arte larga (hero). Recortar a capa em pé num quadrado
 * corta o topo e a base; então o card é montado como nos consoles: a arte larga preenchendo o quadrado e o
 * logo do jogo por cima. Sem arte ou sem logo, cai para a capa em pé.
 */
export function Capa({ j }: { j: Jogo }) {
  // O nome fica por baixo: se a arte faltar ou não carregar (atalho sem arte), aparece o nome, não um quadrado vazio.
  const composta = !!(j.hero && j.logo);
  return (
    <div className="bct-hp-arte">
      <div className="bct-hp-capa-vazia bct-hp-arte-nome">{j.nome}</div>
      {composta && <img src={j.hero} className="bct-hp-arte-fundo" onError={esconder} />}
      {composta && <img src={j.logo} className="bct-hp-arte-logo" onError={esconder} />}
      {!composta && j.capa && <img src={j.capa} className="bct-hp-arte-fundo bct-hp-arte-capa" onError={esconder} />}
      <Selo id={j.id} />
    </div>
  );
}

/** Selo "Update" quando o Nexo (pela nexo-ponte) tem versão nova deste jogo. Sem a ponte, não desenha nada. */
function Selo({ id }: { id: number }) {
  const u = useUpdate(id);
  return u ? <div className="bct-up" title={u.atual ? `${u.atual} → ${u.nova}` : u.nova}>{TEXTO_SELO}</div> : null;
}

export function Avatar({ src, cls }: { src: string | null; cls: string }) {
  return <div className={cls}>{src ? <img src={src} onError={esconder} /> : <Ic.usuario />}</div>;
}

type Props = { ctx: Contexto; layout: Layout; focoInicial?: number; aoFocar?: (j: Jogo | null) => void; updatesAbertos?: boolean };

export function HomeConsole({ ctx, layout, focoInicial = 0, aoFocar, updatesAbertos = false }: Props) {
  const [updates, setUpdates] = useState(updatesAbertos);
  const [foco, setFoco] = useState(focoInicial);
  const hora = useRelogio();
  const n = ctx.jogos.length;
  const j: Jogo | null = foco < n ? ctx.jogos[foco] : null;
  useEffect(() => aoFocar?.(j), [j?.id]);
  useFocoInicial(".bct-hp-item.bct-sel");
  if (updates) return <TelaUpdates layout={layout} hero={j?.hero ?? ""} fechar={() => { setUpdates(false); focar(".bct-aviso, .bct-hp-item.bct-sel"); }} />;
  const p = { ctx, foco, setFoco, hora, j, n, aviso: <AvisoUpdates layout={layout} abrir={() => setUpdates(true)} /> };
  if (layout === "xbox") return <Xbox {...p} />;
  if (layout === "switch") return <Switch {...p} />;
  if (layout === "prisma") return <Prisma {...p} />;
  return <Ps5 {...p} />;
}

type P = { ctx: Contexto; foco: number; setFoco: (i: number) => void; hora: string; j: Jogo | null; n: number; aviso: ReactNode };

/** Fila de capas: o item focado recebe .bct-sel (estado próprio, igual na prévia e no Steam). */
function Fila({ p, cls, extra, rotulo }: { p: P; cls: string; extra: ReactNode; rotulo?: "dentro" | "pilula" }) {
  const { ctx, foco, setFoco, n } = p;
  return (
    <Focusable className={cls} flow-children="row" style={{ "--i": foco } as CSSProperties}>
      {ctx.jogos.map((jg, i) => (
        <Focusable
          key={jg.id}
          className={"bct-hp-item" + (i === foco ? " bct-sel" : "")}
          noFocusRing
          preferredFocus={i === 0}
          onGamepadFocus={() => setFoco(i)}
          onActivate={() => ctx.acoes.jogar(jg)}
          onOKActionDescription="Jogar"
          onSecondaryButton={() => ctx.acoes.detalhes(jg)}
          onSecondaryActionDescription="Detalhes"
        >
          <Capa j={jg} />
          <i className="bct-hp-reflexo" />
          {rotulo === "dentro" && <div className="bct-hp-item-nome">{jg.nome}</div>}
          {rotulo === "pilula" && i === foco && <div className="bct-hp-pilula"><span>{jg.nome}</span></div>}
        </Focusable>
      ))}
      <Focusable
        className={"bct-hp-item bct-hp-item-bib" + (foco === n ? " bct-sel" : "")}
        noFocusRing
        onGamepadFocus={() => setFoco(n)}
        onActivate={() => ctx.acoes.biblioteca()}
        onOKActionDescription="Abrir biblioteca"
      >
        {extra}
      </Focusable>
    </Focusable>
  );
}

export function Botao({ cls, onClick, children, desc, inicial }: { cls: string; onClick: () => void; children: ReactNode; desc?: string; inicial?: boolean }) {
  return (
    <Focusable className={cls} noFocusRing preferredFocus={inicial} onActivate={onClick} onOKActionDescription={desc}>
      {children}
    </Focusable>
  );
}

/* ------------------------------------------------------------------ PS5 */
function Ps5(p: P) {
  const { ctx, hora, j } = p;
  const a = ctx.acoes;
  return (
    <div className="bct-hp bct-ps5">
      <Hero src={j?.hero ?? ""} cls="bct-ps5-hero" />
      <div className="bct-ps5-veu" />
      <Focusable className="bct-ps5-topo" flow-children="row">
        <Botao cls="bct-ps5-aba bct-on" onClick={a.biblioteca} desc="Biblioteca">Jogos</Botao>
        <Botao cls="bct-ps5-aba" onClick={a.midia} desc="Mídia">Mídia</Botao>
        <Botao cls="bct-ps5-aba" onClick={a.favoritos} desc="Favoritos">Favoritos</Botao>
        <div className="bct-hp-mola" />
        {p.aviso}
        <Botao cls="bct-ps5-ic" onClick={a.pesquisar} desc="Pesquisar"><Ic.lupa /></Botao>
        <Botao cls="bct-ps5-ic" onClick={a.configuracoes} desc="Configurações"><Ic.engrenagem /></Botao>
        <Botao cls="bct-ps5-ic bct-ps5-perfil" onClick={a.amigos} desc="Amigos"><Avatar src={ctx.avatar} cls="bct-ps5-avatar" /></Botao>
        <div className="bct-ps5-hora">{hora}</div>
      </Focusable>
      <div className="bct-ps5-janela">
        <Fila p={p} cls="bct-ps5-fila" extra={<div className="bct-hp-bib"><Ic.biblioteca /></div>} />
      </div>
      <div className="bct-ps5-nome" key={"n" + (j?.id ?? "bib")}>{j ? j.nome : "Biblioteca de jogos"}</div>
      {j && (
        <div className="bct-ps5-info" key={"i" + j.id}>
          {j.logo ? <img src={j.logo} className="bct-ps5-logo" onError={esconder} /> : <div className="bct-ps5-titulo">{j.nome}</div>}
        </div>
      )}
      {j && (
        <Focusable className="bct-ps5-acoes" flow-children="row">
          <Botao cls="bct-ps5-jogar" onClick={() => a.jogar(j)} desc="Jogar">Jogar</Botao>
        </Focusable>
      )}
      {j && (
        <div className="bct-ps5-selos">
          <div className="bct-ps5-selo"><Ic.calendario />{quando(j.ultimo)}</div>
          <div className="bct-ps5-selo"><Ic.relogio />{horas(j)}</div>
        </div>
      )}
      {j && (
        <div className="bct-ps5-cartoes">
          <div className="bct-ps5-cartao"><div className="bct-ps5-cartao-t"><Ic.relogio />Tempo de jogo</div><div className="bct-ps5-cartao-v">{horas(j)}</div></div>
          <div className="bct-ps5-cartao"><div className="bct-ps5-cartao-t"><Ic.calendario />Última sessão</div><div className="bct-ps5-cartao-v">{quando(j.ultimo)}</div></div>
          <div className="bct-ps5-cartao"><div className="bct-ps5-cartao-t"><Ic.info />Detalhes do jogo</div><div className="bct-ps5-cartao-v">Conquistas, notícias e mais</div></div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Xbox */
function Xbox(p: P) {
  const { ctx, hora, j } = p;
  const a = ctx.acoes;
  const capas = ctx.jogos.slice(0, 4);
  return (
    <div className="bct-hp bct-xbox">
      <Hero src={j?.hero ?? ""} cls="bct-xbox-hero" />
      <div className="bct-xbox-veu" />
      <Focusable className="bct-xbox-topo" flow-children="row">
        <Botao cls="bct-xbox-perfil" onClick={a.amigos} desc="Amigos">
          <Avatar src={ctx.avatar} cls="bct-xbox-avatar" />
          <div className="bct-xbox-perfil-txt"><div className="bct-xbox-nome">{ctx.usuario || "Jogador"}</div><div className="bct-xbox-sub">Steam</div></div>
        </Botao>
        <div className="bct-xbox-icones">
          <Botao cls="bct-xbox-ic" onClick={a.biblioteca} desc="Biblioteca"><Ic.livros /></Botao>
          <Botao cls="bct-xbox-ic" onClick={a.favoritos} desc="Favoritos"><Ic.estrela /></Botao>
          <Botao cls="bct-xbox-ic" onClick={a.loja} desc="Loja"><Ic.grade /></Botao>
          <Botao cls="bct-xbox-ic" onClick={a.pesquisar} desc="Pesquisar"><Ic.lupa /></Botao>
          <Botao cls="bct-xbox-ic" onClick={a.configuracoes} desc="Configurações"><Ic.engrenagem /></Botao>
        </div>
        {p.aviso}
        <div className="bct-xbox-hora">{hora}</div>
      </Focusable>
      <div className="bct-xbox-janela">
        <Fila p={p} cls="bct-xbox-fila" rotulo="dentro" extra={<div className="bct-hp-bib"><Ic.biblioteca /><span>Biblioteca</span></div>} />
      </div>
      <Focusable className="bct-xbox-cartoes" flow-children="row">
        <Botao cls="bct-xbox-cartao bct-xbox-c1" onClick={a.biblioteca} desc="Abrir">
          <div className="bct-xbox-colagem">{capas.map((c) => <img key={c.id} src={c.capa} onError={esconder} />)}</div>
          <div className="bct-xbox-cartao-txt"><Ic.livros />Ver seus jogos</div>
        </Botao>
        <Botao cls="bct-xbox-cartao bct-xbox-c2" onClick={a.personalizar} desc="Abrir">
          <div className="bct-xbox-ondas" />
          <div className="bct-xbox-cartao-ic"><Ic.pincel /></div>
          <div className="bct-xbox-cartao-txt">Personalizar a Home</div>
        </Botao>
        <Botao cls="bct-xbox-cartao bct-xbox-c3" onClick={a.loja} desc="Abrir">
          {ctx.jogos[1]?.hero && <img className="bct-xbox-cartao-img" src={ctx.jogos[1].hero} onError={esconder} />}
          <div className="bct-xbox-selo"><Ic.sacola />LOJA</div>
          <div className="bct-xbox-cartao-txt">Explorar a Loja Steam</div>
        </Botao>
        <Botao cls="bct-xbox-cartao bct-xbox-c4" onClick={a.controles} desc="Abrir">
          <div className="bct-xbox-cartao-ic bct-xbox-ic-grande"><Ic.controle /></div>
          <div className="bct-xbox-cartao-txt">Configurar o controle</div>
        </Botao>
      </Focusable>
    </div>
  );
}

/* ------------------------------------------------------------------ Switch 2 */
const DOCA: { ic: () => ReactNode; cor: string; nome: string; acao: keyof Contexto["acoes"] }[] = [
  { ic: Ic.biblioteca, cor: "#e60012", nome: "Biblioteca", acao: "biblioteca" },
  { ic: Ic.estrela, cor: "#e0a800", nome: "Favoritos", acao: "favoritos" },
  { ic: Ic.balao, cor: "#f39800", nome: "Amigos", acao: "amigos" },
  { ic: Ic.sacola, cor: "#e83f3f", nome: "Loja", acao: "loja" },
  { ic: Ic.imagem, cor: "#2f6fd6", nome: "Álbum", acao: "midia" },
  { ic: Ic.lupa, cor: "#1fa9c4", nome: "Pesquisar", acao: "pesquisar" },
  { ic: Ic.controle, cor: "#8c8c8c", nome: "Controles", acao: "controles" },
  { ic: Ic.engrenagem, cor: "#8c8c8c", nome: "Configurações", acao: "configuracoes" },
  { ic: Ic.energia, cor: "#8c8c8c", nome: "Energia", acao: "energia" },
];

function Switch(p: P) {
  const { ctx, hora } = p;
  const a = ctx.acoes;
  return (
    <div className="bct-hp bct-sw">
      <div className="bct-sw-fundo" />
      <Focusable className="bct-sw-topo" flow-children="row">
        <Avatar src={ctx.avatar} cls="bct-sw-avatar" />
        <div className="bct-hp-mola" />
        {p.aviso}
        <div className="bct-sw-status"><span className="bct-sw-hora">{hora}</span><Ic.wifi /><span className="bct-sw-bateria"><i /></span></div>
      </Focusable>
      <div className="bct-sw-janela">
        <Fila p={p} cls="bct-sw-fila" rotulo="pilula" extra={<div className="bct-hp-bib"><Ic.biblioteca /></div>} />
      </div>
      <Focusable className="bct-sw-doca" flow-children="row">
        {DOCA.map((d, i) => (
          <Focusable key={d.nome} className={"bct-sw-bt" + (i === 0 ? " bct-sw-bt-cheio" : "")} noFocusRing
            style={{ "--c": d.cor } as CSSProperties} onActivate={() => (a[d.acao] as () => void)()} onOKActionDescription={d.nome}>
            <d.ic />
            <span className="bct-sw-bt-nome">{d.nome}</span>
          </Focusable>
        ))}
      </Focusable>
    </div>
  );
}

/* ------------------------------------------------------------------ Prisma (próprio: vidro flutuante) */
/*
 * Ilhas de "vidro" flutuando sobre a arte do jogo: doca vertical à esquerda, jogo em destaque, prateleira
 * "Continuar jogando" embaixo e status em pílula no canto. O vidro é imitado (gradiente + borda clara), sem
 * backdrop-filter, para não pesar na BC-250.
 */
function Prisma(p: P) {
  const { ctx, hora, j, n } = p;
  const a = ctx.acoes;
  return (
    <div className="bct-hp bct-pr">
      <Hero src={j?.hero ?? ""} cls="bct-pr-hero" />
      <div className="bct-pr-tinta" />
      <div className="bct-pr-vidro bct-pr-status">
        <Ic.wifi /><span className="bct-pr-hora">{hora}</span><Avatar src={ctx.avatar} cls="bct-pr-avatar" />
      </div>
      <Focusable className="bct-pr-nav" flow-children="row">
      <Focusable className="bct-pr-vidro bct-pr-doca" flow-children="column">
        <Botao cls="bct-pr-ic bct-on" onClick={() => focar(".bct-pr .bct-hp-item.bct-sel")} desc="Início"><Ic.casa /></Botao>
        <Botao cls="bct-pr-ic" onClick={a.biblioteca} desc="Biblioteca"><Ic.grade /></Botao>
        <Botao cls="bct-pr-ic" onClick={a.favoritos} desc="Favoritos"><Ic.estrela /></Botao>
        <Botao cls="bct-pr-ic" onClick={a.loja} desc="Loja"><Ic.sacola /></Botao>
        <Botao cls="bct-pr-ic" onClick={a.pesquisar} desc="Pesquisar"><Ic.lupa /></Botao>
        <i className="bct-pr-sep" />
        <Botao cls="bct-pr-ic" onClick={a.amigos} desc="Amigos"><Ic.pessoas /></Botao>
        <Botao cls="bct-pr-ic" onClick={a.midia} desc="Mídia"><Ic.imagem /></Botao>
        <Botao cls="bct-pr-ic" onClick={a.configuracoes} desc="Configurações"><Ic.engrenagem /></Botao>
        <i className="bct-pr-sep" />
        <Botao cls="bct-pr-ic" onClick={a.energia} desc="Energia"><Ic.energia /></Botao>
      </Focusable>
      <Focusable className="bct-pr-col" flow-children="column">
      {p.aviso}
      {j && (
        <div className="bct-pr-destaque" key={"d" + j.id}>
          {j.logo ? <img src={j.logo} className="bct-pr-logo" onError={esconder} /> : <div className="bct-pr-titulo">{j.nome}</div>}
          <div className="bct-pr-selos">
            <span className="bct-pr-vidro"><Ic.relogio />{horas(j)}</span>
            <span className="bct-pr-vidro"><Ic.calendario />{quando(j.ultimo)}</span>
          </div>
          <Focusable className="bct-pr-acoes" flow-children="row">
            <Botao cls="bct-pr-jogar" onClick={() => a.jogar(j)} desc="Jogar"><Ic.jogar />Jogar</Botao>
          </Focusable>
        </div>
      )}
      {!j && <div className="bct-pr-destaque"><div className="bct-pr-titulo">Biblioteca de jogos</div></div>}
      <div className="bct-pr-vidro bct-pr-prateleira">
        <div className="bct-pr-prat-cab"><span>Continuar jogando</span><span>{n} jogos</span></div>
        <div className="bct-pr-janela">
          <Fila p={p} cls="bct-pr-fila" rotulo="dentro" extra={<div className="bct-hp-bib"><Ic.biblioteca /><span>Ver toda a biblioteca</span></div>} />
        </div>
      </div>
      </Focusable>
      </Focusable>
    </div>
  );
}
