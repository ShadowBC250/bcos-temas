// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Biblioteca e página do jogo próprias de cada tema (mesma linguagem da Home):
 *   ps5    — "Biblioteca de jogos": grade de quadrados arredondados, contorno branco no focado, nome embaixo;
 *            página do jogo = arte em tela cheia, logo, "Jogar" em pílula, "…" e cartões de atividade.
 *   xbox   — "Meus jogos": menu lateral à esquerda, grade de blocos com nome na faixa de baixo e contorno
 *            verde; página do jogo = arte no alto, bloco do jogo, botão verde e cartões largos.
 *   switch — "Todos os jogos": fundo liso, grade de quadrados grandes, balão com o nome; página do jogo =
 *            arte quadrada à esquerda e lista de opções arredondadas à direita, botão azul "Iniciar".
 * Página do jogo ÚNICA (07/12): as opções que só existiam na página original do Steam (controle, propriedades,
 * capturas, favoritos, ocultar) abrem num painel DENTRO da nossa página, no estilo do console:
 *   ps5 = menu flutuante ao lado do "•••"; xbox = painel lateral à direita ("Gerenciar jogo");
 *   switch = as opções já ficam na lista ao lado da capa.
 */
import { Focusable, findSP } from "@decky/ui";
import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import { Avatar, Botao, Capa, Hero, esconder, focar, horas, quando, useFocoInicial, useRelogio } from "./Home";
import { Ic } from "./icones";
import { JanelaAtualizar, textoOpcao } from "./Atualizar";
import { JanelaVersoes, ModoVersoes } from "./Versoes";
import { JanelaEmulador } from "./Emuladores";
import { favoritoDe } from "./dados";
import { abrirMenuSteam, temMenuSteam } from "./menuSteam";
import { Emulado, InfoUpdate, useEmulado, useNexoVersoes, useUpdate } from "./nexo";
import { Contexto, Jogo, Layout } from "./tipos";

const COLUNAS: Record<Layout, number> = { ps5: 7, xbox: 6, switch: 6, prisma: 7 };
const JANELA_LINHAS: Record<Layout, number> = { ps5: 4, xbox: 5, switch: 4, prisma: 4 };

function linhas<T>(lista: T[], n: number): T[][] {
  const r: T[][] = [];
  for (let i = 0; i < lista.length; i += n) r.push(lista.slice(i, i + n));
  return r;
}

/* ================================================================ Biblioteca */
type BibProps = { ctx: Contexto; todos: Jogo[]; layout: Layout; focoInicial?: number };

export function BibliotecaConsole({ ctx, todos, layout, focoInicial = 0 }: BibProps) {
  const [foco, setFoco] = useState(focoInicial);
  const hora = useRelogio();
  const a = ctx.acoes;
  const n = COLUNAS[layout];
  const sel = todos[foco];
  useFocoInicial(".bct-pg-item.bct-sel");

  // Só as linhas perto do foco existem na tela (a BC tem ~3.700 atalhos; desenhar todos pesa).
  // A linha focada fica sempre em 2º lugar; a grade não rola, ela troca as linhas.
  const todasLinhas = linhas(todos, n);
  const linhaFoco = Math.floor(foco / n);
  const ini = Math.max(0, linhaFoco - 1);
  const visiveis = todasLinhas.slice(ini, ini + JANELA_LINHAS[layout]);

  const grade = (
    <Focusable className="bct-pg-grade" flow-children="column">
      {visiveis.map((linha, k) => {
        const l = ini + k;
        return (
        <Focusable key={l} className="bct-pg-linha" flow-children="row">
          {linha.map((jg, c) => {
            const i = l * n + c;
            return (
              <Focusable
                key={jg.id}
                className={"bct-pg-item" + (i === foco ? " bct-sel" : "")}
                noFocusRing
                preferredFocus={i === 0}
                onGamepadFocus={() => setFoco(i)}
                onActivate={() => a.detalhes(jg)}
                onOKActionDescription="Abrir"
                onSecondaryButton={() => a.jogar(jg)}
                onSecondaryActionDescription="Jogar"
              >
                <div className="bct-pg-quadro">
                  <Capa j={jg} />
                  <i className="bct-hp-reflexo" />
                  {layout === "xbox" && <div className="bct-pg-faixa">{jg.nome}</div>}
                </div>
                {layout === "ps5" && <div className="bct-pg-legenda">{jg.nome}</div>}
                {layout === "switch" && i === foco && <div className="bct-hp-pilula bct-pg-pilula"><span>{jg.nome}</span></div>}
              </Focusable>
            );
          })}
        </Focusable>
        );
      })}
    </Focusable>
  );

  if (layout === "xbox") {
    return (
      <div className="bct-pg bct-pg-xbox">
        <div className="bct-pg-fundo" />
        <Focusable className="bct-pgx-lado" flow-children="column">
          <div className="bct-pgx-titulo">Meus jogos</div>
          <Botao cls="bct-pgx-menu bct-on" onClick={() => undefined} desc="Jogos"><Ic.controle />Jogos<span className="bct-pgx-conta">{todos.length}</span></Botao>
          <Botao cls="bct-pgx-menu" onClick={a.loja} desc="Loja"><Ic.sacola />Loja</Botao>
          <Botao cls="bct-pgx-menu" onClick={a.pesquisar} desc="Pesquisar"><Ic.lupa />Pesquisar</Botao>
          <Botao cls="bct-pgx-menu" onClick={a.configuracoes} desc="Configurações"><Ic.engrenagem />Configurações</Botao>
          <div className="bct-hp-mola" />
          <div className="bct-pgx-perfil"><Avatar src={ctx.avatar} cls="bct-xbox-avatar" /><span>{ctx.usuario || "Jogador"}</span></div>
        </Focusable>
        <div className="bct-pgx-cab">
          <span className="bct-pgx-filtro">Ordenar: Jogados recentemente</span>
          <div className="bct-hp-mola" />
          <span className="bct-pgx-hora">{hora}</span>
        </div>
        <div className="bct-pg-rolagem">{grade}</div>
      </div>
    );
  }

  if (layout === "switch") {
    return (
      <div className="bct-pg bct-pg-sw">
        <div className="bct-sw-fundo" />
        <div className="bct-pgs-cab">
          <div className="bct-pgs-titulo"><Ic.biblioteca />Todos os jogos</div>
          <div className="bct-hp-mola" />
          <div className="bct-pgs-conta">{todos.length} jogos</div>
          <div className="bct-sw-status"><span className="bct-sw-hora">{hora}</span><Ic.wifi /><span className="bct-sw-bateria"><i /></span></div>
        </div>
        <div className="bct-pg-rolagem">{grade}</div>
      </div>
    );
  }

  return (
    <div className="bct-pg bct-pg-ps5">
      <div className="bct-pg-fundo" />
      {sel && <div className="bct-pgp-brilho" key={sel.id} style={{ backgroundImage: `url("${sel.hero || sel.capa}")` } as CSSProperties} />}
      <div className="bct-pgp-cab">
        <div className="bct-pgp-titulo">Biblioteca de jogos</div>
        <div className="bct-pgp-abas"><span className="bct-on">Sua coleção</span></div>
        <div className="bct-hp-mola" />
        <span className="bct-pgp-conta">{todos.length} jogos · Jogados recentemente</span>
        <span className="bct-ps5-hora">{hora}</span>
      </div>
      <div className="bct-pg-rolagem">{grade}</div>
    </div>
  );
}

/* ================================================================ Página do jogo */
type JogoProps = { ctx: Contexto; jogo: Jogo; layout: Layout; opcoesAbertas?: boolean };
type Opcao = { ic: () => ReactNode; nome: string; desc: string; f: () => void; longo?: string; ativo?: boolean };
/** Estado do favorito do jogo aberto (a opção muda de nome e a estrela fica na cor de destaque). */
type Fav = { on: boolean; alternar: () => void };

/** Janelas do Nexo que as opções abrem; só vem o que vale para este jogo. */
type Ver = { versoes?: (m: ModoVersoes) => void; emulador?: { nome: string; ausente: boolean; abrir: () => void } } | null | undefined;

function opcoesDo(j: Jogo, a: Contexto["acoes"], u?: InfoUpdate | null, atualizar?: () => void, ver?: Ver, fav?: Fav): Opcao[] {
  // "Atualizar" só existe com a nexo-ponte e uma versão nova do Nexo para este jogo (fica em 1º).
  const up: Opcao[] = u && atualizar ? [{ ic: Ic.baixar, nome: "Atualizar", desc: textoOpcao(u), f: atualizar, longo: `Atualizar (${textoOpcao(u)})` }] : [];
  // Versões instaladas pelo Nexo (só com a ponte que tem o recurso "versoes").
  const versoes = ver?.versoes;
  const vs: Opcao[] = versoes ? [
    { ic: Ic.trocar, nome: "Trocar versão", desc: "Escolher qual versão instalada usar", f: () => versoes("trocar") },
    { ic: Ic.lixeira, nome: "Apagar versões antigas", desc: "Liberar espaço das versões que não usa", f: () => versoes("apagar") },
  ] : [];
  const em: Opcao[] = ver?.emulador ? [{ ic: Ic.trocar, nome: "Trocar emulador", desc: ver.emulador.ausente ? "O escolhido foi desinstalado: escolha outro" : ver.emulador.nome ? `Em uso: ${ver.emulador.nome}` : "Escolher em qual emulador o jogo abre", f: ver.emulador.abrir }] : [];
  return [
    ...up,
    ...em,
    ...vs,
    { ic: Ic.controle, nome: "Configurar controle", desc: "Botões e perfil deste jogo", f: () => a.controle(j) },
    { ic: Ic.ajustes, nome: "Propriedades", desc: "Inicialização, compatibilidade e atalho", f: () => a.propriedades(j) },
    { ic: Ic.trofeu, nome: "Conquistas", desc: "Seu progresso", f: () => a.conquistas(j) },
    { ic: Ic.camera, nome: "Capturas de tela", desc: "Fotos e vídeos (Mídia do Steam)", f: () => a.capturas(j) },
    fav?.on
      ? { ic: Ic.estrelaCheia, nome: "Remover dos favoritos", desc: "Este jogo está nos favoritos", f: fav.alternar, ativo: true }
      : { ic: Ic.estrela, nome: "Adicionar aos favoritos", desc: "Mostrar este jogo em Favoritos", f: () => (fav ? fav.alternar() : a.favorito(j)) },
    { ic: Ic.olho, nome: "Ocultar da biblioteca", desc: "Some da Home e da Biblioteca", f: () => a.ocultar(j) },
    // Menu original do Steam: traz os itens que outros plugins põem lá (ex.: SteamGridDB "Alterar Arte do Jogo...")
    ...(temMenuSteam() ? [{ ic: Ic.pontos, nome: "Mais opções", desc: "Opções dos seus plugins (ex.: alterar a arte do jogo)", f: () => void abrirMenuSteam(j.id, findSP()?.document) }] : []),
  ];
}

/** Painel de opções dentro da página (PS5 e Xbox). B fecha e volta ao botão que abriu. */
function PainelOpcoes({ j, a, cls, fechar, cab, u, atualizar, ver, fav }: { j: Jogo; a: Contexto["acoes"]; cls: string; fechar: () => void; cab?: boolean; u?: InfoUpdate | null; atualizar?: () => void; ver?: Ver; fav?: Fav }) {
  return (
    <Focusable className={`bct-op ${cls}`} flow-children="column" onCancelButton={fechar} onCancelActionDescription="Fechar">
      {cab && (
        <div className="bct-op-cab">
          <div className="bct-op-mini"><Capa j={j} /></div>
          <div><b>{j.nome}</b><span>Gerenciar jogo</span></div>
        </div>
      )}
      {opcoesDo(j, a, u, atualizar, ver, fav).map((o, i) => (
        <Botao key={i} cls={`bct-op-item bct-op-${i}${o.ativo ? " bct-op-on" : ""}`} onClick={o.f} desc="Abrir" inicial={i === 0}>
          <o.ic /><span className="bct-op-txt"><b>{o.nome}</b><small>{o.desc}</small></span>
        </Botao>
      ))}
    </Focusable>
  );
}

export function JogoConsole({ ctx, jogo: j, layout, opcoesAbertas = false }: JogoProps) {
  const hora = useRelogio();
  const a = ctx.acoes;
  const [aberto, setAberto] = useState(opcoesAbertas);
  useFocoInicial(".bct-ps5-jogar, .bct-pjx-jogar, .bct-pjr-jogar, .bct-pjs-iniciar");
  const fechar = () => setAberto(false);
  // Selo/opção "Atualizar" do Nexo (só com a nexo-ponte; ver nexo.ts e Atualizar.tsx).
  const u = useUpdate(j.id);
  // Guarda o update de quando a janela abriu: no fim, o estado relido não tem mais versão nova e a janela
  // precisa continuar aberta para mostrar "Jogo atualizado".
  const [janelaUp, setJanelaUp] = useState<InfoUpdate | null>(null);
  const abrirUp = () => {
    setJanelaUp(u);
    setAberto(false);
  };
  const fecharUp = () => {
    setJanelaUp(null);
    focar(".bct-ps5-mais, .bct-pjx-bt-ger, .bct-pjr-mais, .bct-pjs-iniciar");
  };
  // Abriu: foco no 1º item do painel. Fechou (B): foco volta ao botão que abriu (não se abriu a janela de update).
  const jaAbriu = useRef(false);
  useEffect(() => {
    if (aberto) {
      jaAbriu.current = true;
      focar(".bct-op .bct-op-0");
    } else if (jaAbriu.current && !janelaUp && !janelaVer && !janelaEmu) focar(".bct-ps5-mais, .bct-pjx-bt-ger, .bct-pjr-mais");
  }, [aberto]);
  // Favorito com estado: lê da coleção do Steam e redesenha ao trocar
  const [favOn, setFavOn] = useState(() => favoritoDe(j.id));
  const fav: Fav = { on: favOn, alternar: () => { a.favorito(j); setFavOn(!favOn); setTimeout(() => setFavOn(favoritoDe(j.id)), 400); } };
  // Trocar versão / Apagar versões antigas (Nexo, contrato 2b)
  const nid = useNexoVersoes(j.id);
  const [janelaVer, setJanelaVer] = useState<{ id: string; modo: ModoVersoes } | null>(null);
  // Trocar emulador (Nexo, contrato 2c). Guarda os dados de quando abriu: a lista não muda por baixo da janela.
  const emulado = useEmulado(j.id);
  const [janelaEmu, setJanelaEmu] = useState<Emulado | null>(null);
  const ver: Ver = {
    versoes: nid ? (m) => { setJanelaVer({ id: nid, modo: m }); setAberto(false); } : undefined,
    emulador: emulado ? { nome: emulado.lista.find((m) => m.id === emulado.emulador)?.nome ?? "", ausente: emulado.ausente, abrir: () => { setJanelaEmu(emulado); setAberto(false); } } : undefined,
  };
  const fecharVer = () => {
    setJanelaVer(null);
    setJanelaEmu(null);
    focar(".bct-ps5-mais, .bct-pjx-bt-ger, .bct-pjr-mais, .bct-pjs-iniciar");
  };
  const janela = janelaUp ? <JanelaAtualizar j={j} u={janelaUp} layout={layout} fechar={fecharUp} />
    : janelaVer ? <JanelaVersoes j={j} id={janelaVer.id} modo={janelaVer.modo} layout={layout} fechar={fecharVer} />
    : janelaEmu ? <JanelaEmulador j={j} e={janelaEmu} layout={layout} fechar={fecharVer} /> : null;

  if (layout === "xbox") {
    return (
      <div className="bct-pj bct-pj-xbox">
        <Hero src={j.hero} cls="bct-pjx-hero" />
        <div className="bct-pjx-veu" />
        <div className="bct-pjx-hora">{hora}</div>
        <div className="bct-pjx-bloco">
          <div className="bct-pjx-capa"><Capa j={j} /></div>
          <div className="bct-pjx-txt">
            <div className="bct-pjx-nome">{j.nome}</div>
            <div className="bct-pjx-sub">{horas(j)} jogadas · {quando(j.ultimo)}</div>
            <Focusable className="bct-pjx-botoes" flow-children="row">
              <Botao cls="bct-pjx-jogar" onClick={() => a.jogar(j)} desc="Jogar" inicial><Ic.jogar />Jogar</Botao>
              <Botao cls="bct-pjx-bt" onClick={() => a.conquistas(j)} desc="Conquistas"><Ic.info />Conquistas</Botao>
              <Botao cls="bct-pjx-bt bct-pjx-bt-ger" onClick={() => setAberto(true)} desc="Gerenciar"><Ic.pontos />Gerenciar jogo</Botao>
            </Focusable>
          </div>
        </div>
        <Focusable className="bct-pjx-cartoes" flow-children="row">
          <Botao cls="bct-pjx-cartao" onClick={() => a.conquistas(j)} desc="Abrir"><Ic.relogio /><b>{horas(j)}</b><span>Tempo de jogo</span></Botao>
          <Botao cls="bct-pjx-cartao" onClick={() => a.conquistas(j)} desc="Abrir"><Ic.calendario /><b>{quando(j.ultimo)}</b><span>Última sessão</span></Botao>
          <Botao cls="bct-pjx-cartao" onClick={() => a.controle(j)} desc="Abrir"><Ic.controle /><b>Controle</b><span>Configurar botões</span></Botao>
          <Botao cls="bct-pjx-cartao" onClick={() => a.propriedades(j)} desc="Abrir"><Ic.ajustes /><b>Propriedades</b><span>Inicialização e compatibilidade</span></Botao>
        </Focusable>
        {aberto && <div className="bct-op-veu" />}
        {aberto && <PainelOpcoes j={j} a={a} cls="bct-op-xbox" fechar={fechar} cab u={u} atualizar={abrirUp} ver={ver} fav={fav} />}
        {janela}
      </div>
    );
  }

  if (layout === "switch") {
    return (
      <div className="bct-pj bct-pj-sw">
        <div className="bct-sw-fundo" />
        <div className="bct-pjs-cab">
          <div className="bct-hp-mola" />
          <div className="bct-sw-status"><span className="bct-sw-hora">{hora}</span><Ic.wifi /><span className="bct-sw-bateria"><i /></span></div>
        </div>
        <div className="bct-pjs-capa bct-sel"><Capa j={j} /><i className="bct-hp-reflexo" /></div>
        <div className="bct-pjs-lado">
          <div className="bct-pjs-nome">{j.nome}</div>
          <div className="bct-pjs-sub"><span><Ic.relogio />{horas(j)}</span><span><Ic.calendario />{quando(j.ultimo)}</span></div>
          <Focusable className="bct-pjs-lista" flow-children="column">
            <Botao cls="bct-pjs-iniciar" onClick={() => a.jogar(j)} desc="Iniciar" inicial><Ic.jogar />Iniciar</Botao>
            {opcoesDo(j, a, u, abrirUp, ver, fav).map((o, i) => (
              <Botao key={i} cls={`bct-pjs-op bct-op-${i}${o.ativo ? " bct-op-on" : ""}`} onClick={o.f} desc="Abrir"><o.ic />{o.longo ?? o.nome}</Botao>
            ))}
          </Focusable>
        </div>
        {janela}
      </div>
    );
  }

  if (layout === "prisma") {
    return (
      <div className="bct-pj bct-pj-pr">
        <Hero src={j.hero} cls="bct-pr-hero" />
        <div className="bct-pjr-tinta" />
        <div className="bct-pr-vidro bct-pr-status"><Ic.wifi /><span className="bct-pr-hora">{hora}</span></div>
        <div className="bct-pr-vidro bct-pjr-ficha">
          {j.logo ? <img src={j.logo} className="bct-pjr-logo" onError={esconder} /> : <div className="bct-pr-titulo">{j.nome}</div>}
          {j.logo && <div className="bct-pjr-nome">{j.nome}</div>}
          <Focusable className="bct-pr-acoes" flow-children="row">
            <Botao cls="bct-pr-jogar bct-pjr-jogar" onClick={() => a.jogar(j)} desc="Jogar" inicial><Ic.jogar />Jogar</Botao>
            <Botao cls="bct-pr-vidro bct-pr-mais bct-pjr-mais" onClick={() => setAberto(true)} desc="Opções"><Ic.pontos /></Botao>
          </Focusable>
        </div>
        <Focusable className="bct-pjr-cartoes" flow-children="row">
          <Botao cls="bct-pr-vidro bct-pjr-cartao" onClick={() => a.conquistas(j)} desc="Abrir"><b>{horas(j)}</b><span>Tempo de jogo</span></Botao>
          <Botao cls="bct-pr-vidro bct-pjr-cartao" onClick={() => a.conquistas(j)} desc="Abrir"><b>{quando(j.ultimo)}</b><span>Última sessão</span></Botao>
          <Botao cls="bct-pr-vidro bct-pjr-cartao" onClick={() => a.conquistas(j)} desc="Abrir"><b>Conquistas</b><span>Veja o seu progresso</span></Botao>
          <Botao cls="bct-pr-vidro bct-pjr-cartao" onClick={() => a.propriedades(j)} desc="Abrir"><b>Propriedades</b><span>Inicialização e compatibilidade</span></Botao>
        </Focusable>
        {aberto && <div className="bct-op-veu" />}
        {aberto && <PainelOpcoes j={j} a={a} cls="bct-op-pr" fechar={fechar} u={u} atualizar={abrirUp} ver={ver} fav={fav} />}
        {janela}
      </div>
    );
  }

  return (
    <div className="bct-pj bct-pj-ps5">
      <Hero src={j.hero} cls="bct-ps5-hero" />
      <div className="bct-pjp-veu" />
      <div className="bct-pjp-topo"><div className="bct-hp-mola" /><span className="bct-ps5-hora">{hora}</span></div>
      <div className="bct-pjp-info">
        {j.logo ? <img src={j.logo} className="bct-pjp-logo" onError={esconder} /> : <div className="bct-pjp-titulo">{j.nome}</div>}
        <Focusable className="bct-pjp-acoes" flow-children="row">
          <Botao cls="bct-ps5-jogar" onClick={() => a.jogar(j)} desc="Jogar" inicial>Jogar</Botao>
          <Botao cls="bct-ps5-mais" onClick={() => setAberto(true)} desc="Opções"><Ic.pontos /></Botao>
        </Focusable>
        <div className="bct-pjp-selos">
          <span><Ic.relogio />{horas(j)}</span>
          <span><Ic.calendario />{quando(j.ultimo)}</span>
        </div>
      </div>
      <div className="bct-pjp-rotulo">Atividades</div>
      <Focusable className="bct-pjp-cartoes" flow-children="row">
        <Botao cls="bct-pjp-cartao" onClick={() => a.conquistas(j)} desc="Abrir">
          <div className="bct-pjp-cartao-ic"><Ic.info /></div><b>Conquistas</b><span>Veja o seu progresso</span>
        </Botao>
        <Botao cls="bct-pjp-cartao" onClick={() => a.conquistas(j)} desc="Abrir">
          <div className="bct-pjp-cartao-ic"><Ic.relogio /></div><b>{horas(j)}</b><span>Tempo de jogo total</span>
        </Botao>
        <Botao cls="bct-pjp-cartao" onClick={() => a.controle(j)} desc="Abrir">
          <div className="bct-pjp-cartao-ic"><Ic.controle /></div><b>Controle</b><span>Configurar botões</span>
        </Botao>
        <Botao cls="bct-pjp-cartao" onClick={() => a.propriedades(j)} desc="Abrir">
          <div className="bct-pjp-cartao-ic"><Ic.ajustes /></div><b>Propriedades</b><span>Inicialização e compatibilidade</span>
        </Botao>
      </Focusable>
      {aberto && <div className="bct-op-veu" />}
      {aberto && <PainelOpcoes j={j} a={a} cls="bct-op-ps5" fechar={fechar} u={u} atualizar={abrirUp} ver={ver} fav={fav} />}
      {janela}
    </div>
  );
}
