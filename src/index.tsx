/*
 * BCOS Temas — painel Decky (GPL-3.0-or-later).
 *
 * Seletor de tema (codinome / console de referência), "Desligar tudo", os 6 ajustes finos (PRD RF-03),
 * o tema Customizado, diagnóstico e "Sobre" com o aviso de não afiliação (PRD §5).
 */
import { ButtonItem, DropdownItem, Field, PanelSection, PanelSectionRow, staticClasses, ToggleField } from "@decky/ui";
import { definePlugin } from "@decky/api";
import { useEffect, useState } from "react";
import { TEMAS } from "./gerado/temas";
import {
  assinar, desligarTudo, encerrar, iniciar, mudar, obterConfig, obterDiagnostico,
} from "./motor/controle";
import { FONTES } from "./motor/fontes";
import { recarregarSons } from "./home/sons";
import { ajustesDe } from "./motor/tokens";
import { AJUSTES_PADRAO, Ajustes, Config } from "./motor/tipos";

const CORES: { label: string; data: string | null }[] = [
  { label: "Do tema", data: null },
  { label: "Azul", data: "#2f6fe4" }, { label: "Ciano", data: "#22c3dd" }, { label: "Verde", data: "#2a9c3c" },
  { label: "Amarelo", data: "#f2b705" }, { label: "Laranja", data: "#f07a1a" }, { label: "Vermelho", data: "#e23b3b" },
  { label: "Rosa", data: "#e4489b" }, { label: "Roxo", data: "#8b5cf6" },
];
const FUNDOS: { label: string; data: string | null }[] = [
  { label: "Do tema", data: null }, { label: "Preto", data: "#08090b" }, { label: "Grafite", data: "#1e2024" },
  { label: "Azul-noite", data: "#0b1224" }, { label: "Verde-escuro", data: "#0c1a12" }, { label: "Vinho", data: "#1e0b12" },
  { label: "Roxo-escuro", data: "#160f26" }, { label: "Cinza-claro", data: "#e9e9ec" }, { label: "Branco", data: "#ffffff" },
];

function useEstado(): [Config, ReturnType<typeof obterDiagnostico>] {
  const [, set] = useState(0);
  useEffect(() => assinar(() => set((n) => n + 1)), []);
  return [obterConfig(), obterDiagnostico()];
}

/** Entradas do seletor: um item por tema e variante. */
function opcoesTema() {
  const out: { data: string; label: string }[] = [{ data: "off", label: "Desligado" }];
  for (const [id, t] of Object.entries(TEMAS)) {
    const nome = t.meta.referencia ? `${t.meta.nome} / ${t.meta.referencia}` : t.meta.nome;
    const vars = Object.keys(t.meta.variantes ?? {});
    if (vars.length) vars.forEach((v) => out.push({ data: `${id}:${v}`, label: `${nome} — ${rotulo(v)}` }));
    else out.push({ data: `${id}:`, label: nome });
  }
  out.push({ data: "customizado:", label: "Customizado" });
  return out;
}

const rotulo = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

function Painel() {
  const [cfg, diag] = useEstado();
  const aj = ajustesDe(cfg);
  const atual = !cfg.ativo ? "off" : `${cfg.tema}:${cfg.tema === "customizado" ? "" : cfg.variante ?? TEMAS[cfg.tema]?.meta.variante_padrao ?? ""}`;
  const ajustar = (p: Partial<Ajustes>) =>
    mudar({ ajustes: { ...cfg.ajustes, [cfg.tema]: { ...aj, ...p } } }, true);
  const meta = TEMAS[cfg.tema === "customizado" ? cfg.customizado.base : cfg.tema]?.meta;

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          {cfg.ativo ? (
            <ButtonItem layout="below" onClick={() => void desligarTudo()}>Desligar tudo</ButtonItem>
          ) : (
            <ButtonItem layout="below" onClick={() => void mudar({ ativo: true })}>Ligar tema</ButtonItem>
          )}
        </PanelSectionRow>
        {diag.seguranca && (
          <PanelSectionRow>
            <Field label="Modo de segurança" description="O Steam recarregou logo depois de aplicar o tema, então ele foi desligado. Toque em Ligar tema para tentar de novo." />
          </PanelSectionRow>
        )}
        <PanelSectionRow>
          <DropdownItem
            label="Tema"
            description={cfg.ativo && meta ? meta.descricao : undefined}
            rgOptions={opcoesTema()}
            selectedOption={atual}
            onChange={(o) => {
              const d = String(o.data);
              if (d === "off") return void desligarTudo();
              const [tema, variante] = d.split(":");
              void mudar({ ativo: true, tema, variante: variante || null });
            }}
          />
        </PanelSectionRow>
      </PanelSection>

      {cfg.ativo && (
        <PanelSection title="Ajustes">
          <PanelSectionRow>
            <DropdownItem label="Cor de destaque" rgOptions={CORES} selectedOption={aj.destaque}
              onChange={(o) => ajustar({ destaque: o.data })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <DropdownItem label="Fonte"
              rgOptions={[{ data: null, label: "Do tema" }, ...Object.entries(FONTES).map(([id, f]) => ({ data: id, label: f.nome }))]}
              selectedOption={aj.fonte} onChange={(o) => ajustar({ fonte: o.data })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <DropdownItem label="Tamanho do texto"
              rgOptions={[0.9, 1, 1.1, 1.2].map((x) => ({ data: x, label: `${Math.round(x * 100)}%` }))}
              selectedOption={aj.texto} onChange={(o) => ajustar({ texto: o.data })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <DropdownItem label="Cantos das capas"
              rgOptions={[["tema", "Do tema"], ["retas", "Retos"], ["suaves", "Suaves"], ["redondas", "Redondos"]].map(([data, label]) => ({ data, label }))}
              selectedOption={aj.capas} onChange={(o) => ajustar({ capas: o.data })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <DropdownItem label="Home, Biblioteca e página do jogo"
              rgOptions={[{ data: "tema", label: "Telas do console" }, { data: "steam", label: "Telas do Steam" }]}
              selectedOption={aj.home} onChange={(o) => ajustar({ home: o.data })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField label="Música do jogo na Home" checked={aj.musica}
              description="PS3, PS4 e PS5: automática, de dentro do jogo. Outros: ponha um áudio com o nome do jogo em settings/bcos-temas/musicas/"
              onChange={(v) => ajustar({ musica: v })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <ToggleField label="Sons de navegação do tema" checked={aj.sons}
              description="Sons próprios no estilo do console. Para trocar, ponha navegar/selecionar/voltar/menu/aba/iniciar (.ogg, .mp3 ou .wav) em settings/bcos-temas/sons/<tema>/"
              onChange={(v) => ajustar({ sons: v })} />
          </PanelSectionRow>
          {aj.sons && (
            <PanelSectionRow>
              <ButtonItem layout="below" onClick={() => recarregarSons()}>Recarregar sons trocados</ButtonItem>
            </PanelSectionRow>
          )}
          <PanelSectionRow>
            <DropdownItem label="Efeitos"
              rgOptions={[{ data: "min", label: "Mínimos" }, { data: "normal", label: "Normais" }, { data: "pulso", label: "Com foco pulsante" }]}
              selectedOption={aj.efeitos} onChange={(o) => ajustar({ efeitos: o.data })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <ButtonItem layout="below"
              onClick={() => void mudar({ ajustes: { ...cfg.ajustes, [cfg.tema]: { ...AJUSTES_PADRAO } } }, true)}>
              Restaurar padrão do tema
            </ButtonItem>
          </PanelSectionRow>
        </PanelSection>
      )}

      {cfg.ativo && cfg.tema === "customizado" && (
        <PanelSection title="Customizado">
          <PanelSectionRow>
            <DropdownItem label="Começar de"
              rgOptions={Object.entries(TEMAS).map(([id, t]) => ({ data: id, label: t.meta.referencia ? `${t.meta.nome} / ${t.meta.referencia}` : t.meta.nome }))}
              selectedOption={cfg.customizado.base}
              onChange={(o) => void mudar({ customizado: { ...cfg.customizado, base: o.data, variante: null } })} />
          </PanelSectionRow>
          <PanelSectionRow>
            <DropdownItem label="Fundo" rgOptions={FUNDOS} selectedOption={cfg.customizado.fundo}
              onChange={(o) => void mudar({ customizado: { ...cfg.customizado, fundo: o.data } }, true)} />
          </PanelSectionRow>
          <PanelSectionRow>
            <DropdownItem label="Superfície" rgOptions={FUNDOS} selectedOption={cfg.customizado.superficie}
              onChange={(o) => void mudar({ customizado: { ...cfg.customizado, superficie: o.data } }, true)} />
          </PanelSectionRow>
        </PanelSection>
      )}

      <PanelSection title="Diagnóstico">
        <PanelSectionRow>
          <Field label="Steam" description={`versão ${diag.steam} · ${diag.janelas.length} janela(s) · aplicado em ${diag.ultimaAplicacaoMs} ms`} />
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label="Regras ativas"
            description={`Big Picture ${diag.relatorio.regras.sp} · Menu ${diag.relatorio.regras.menu} · Acesso rápido ${diag.relatorio.regras.qam} · descartadas ${diag.relatorio.descartadas}`} />
        </PanelSectionRow>
        {diag.relatorio.faltando.length > 0 && (
          <PanelSectionRow>
            <Field label="Componentes não encontrados (Steam atualizou?)" description={diag.relatorio.faltando.join(", ")} />
          </PanelSectionRow>
        )}
        {diag.terceiros > 0 && cfg.ativo && (
          <PanelSectionRow>
            <Field label="Atenção" description={`${diag.terceiros} estilos de outro plugin de temas (CSS Loader) estão ativos ao mesmo tempo. Desative os temas dele para o visual e a fluidez ficarem certos.`} />
          </PanelSectionRow>
        )}
      </PanelSection>

      <PanelSection title="Sobre">
        <PanelSectionRow>
          <Field description="BCOS Temas · GPL-3.0-or-later · fontes Inter, Selawik e Nunito (SIL OFL 1.1). PlayStation, Xbox e Nintendo Switch são marcas de seus respectivos donos. Este projeto é independente, gratuito e não é afiliado, patrocinado nem aprovado pela Sony, Microsoft ou Nintendo." />
        </PanelSectionRow>
      </PanelSection>
    </>
  );
}

export default definePlugin(() => {
  void iniciar();
  return {
    name: "BCOS Temas",
    titleView: <div className={staticClasses.Title}>BCOS Temas</div>,
    content: <Painel />,
    icon: <span style={{ fontSize: 18 }}>◐</span>,
    onDismount: encerrar,
  };
});
