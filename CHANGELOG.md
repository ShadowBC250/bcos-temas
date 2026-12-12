# Changelog

## 0.8.0 — 12/12/2026

- **Versões instaladas pelo Nexo** (opcional; precisa do Nexo 1.7.1 e da nexo-ponte 0.2.0): nos "•••" de todo jogo do Nexo, "Trocar versão" (escolhe qual versão instalada o jogo abre, sem apagar nada) e "Apagar versões antigas" (caixas de marcar pelo controle, a versão em uso protegida, confirmação com o espaço liberado). Sem a ponte nova, as opções não aparecem.
- **Selo "Update" também fora da Biblioteca**: coleções, listas e os recentes da Home do Steam, em todos os temas.

## 0.7.1 — 09/12/2026

- **Ajustes do painel voltam a valer nas telas do tema**: cor de destaque (também na cor de foco), fonte, tamanho do texto e cantos das capas agora mudam a Home, a página do jogo, as opções e os cards da Biblioteca. Trocar Home do tema/do Steam, música e sons aplica na hora.

## 0.7.0 — 09/12/2026

- **Tema novo: Prisma** (4º tema, próprio): painéis de "vidro" flutuando sobre a arte do jogo, manchas de cor rosa, roxa e azul, foco em pílula branca. Home própria com barra lateral de ícones navegável pelo controle, página do jogo com ficha de vidro e opções flutuantes, Biblioteca com 7 cards por linha, menu lateral flutuante, tela de carregamento e sons próprios. O vidro é imitado (gradiente e borda clara), sem desfoque, para não pesar.
- **O tema não desliga mais sozinho quando o Steam reinicia**: a proteção contra travamento gravava "desligado" quando o Steam recarregava 2 vezes em 3 minutos (ex.: emulador sem memória). Agora a escolha do usuário nunca é alterada; no pior caso o tema espera 15 s para aplicar.
- **Espaçamento da Biblioteca certo desde a primeira abertura**, em todos os temas (as abas grandes abriam com as medidas do Steam até rolar, principalmente depois de atualizar o plugin).
- **Menu lateral alinhado** em todos os temas e, no **Confete**, ícones do menu com as cores da barra da Home.

## 0.6.0 — 08/12/2026

- **Atualizar jogos pelo Nexo** (opcional, precisa do launcher Nexo e do plugin nexo-ponte): selo "Update" nos cards, opção "Atualizar" na página do jogo, janela com progresso e Cancelar. Sem o Nexo, nada aparece.

## 0.5.1 — 07/12/2026 (primeira versão publicada no GitHub)

- **Cards da Biblioteca do Steam no desenho aprovado** (src/home/biblioteca.ts, prints em previa/prints/v5): cada jogo vira um quadrado com o fundo do jogo + logo (a mesma arte da Home), nome embaixo (PS5/Xbox) ou balão com o nome só no focado (Switch); contorno de foco do tema em volta do quadrado (branco no PS5, verde no Xbox, anel azul-degradê no Switch). Saíram o brilho colorido, o contorno e o "3D" do Steam que deixavam a borda estranha. Sem arte de fundo, fica a capa do Steam recortada em quadrado. Os blocos do plugin Abas de Consoles ganham o mesmo quadrado, com o nome e a contagem embaixo.
- **Grade mais densa: 8 por linha e vão curto entre linhas** (24 jogos na tela, antes 14). A grade do Steam é virtual e calcula as células sozinha, então o tamanho é ajustado na própria classe da grade (largura/altura da célula, vãos e colunas, de forma consistente em todas as contas dela), com try/catch: qualquer erro volta ao cálculo do Steam. Conferido rolando até o fim numa réplica com as mesmas contas: nenhuma linha some.
- **Tema que sumia depois do boot** (causa do "biblioteca igual à do Steam" depois de reiniciar a BC): o plugin carregava antes de o Steam montar alguns módulos (biblioteca, menu), guardava "classe não encontrada" e nunca mais tentava. Agora não guarda o que faltou e tenta de novo em 5 s, 15 s, 30 s, 1, 2 e 5 min enquanto faltar alguma classe.
- Corrigido no mesmo dia (visto por ele na TV): os blocos de Consoles/Coleções ficavam com 46 px de altura e as artes empilhadas, porque o botão do Steam (DialogButton) deixa o `::before` absoluto e o espaçador do quadrado não ocupava lugar. Agora o quadrado vem do `padding-top: 100%` do próprio bloco. A réplica local passou a usar as mesmas classes do botão real.
- Sons: o controle deslizante (volume, brilho...) também usa o som "navegar" do tema.

## 0.5.0 — 07/12/2026 (instalada na BC às 08:00; prévia v4 aprovada; testada por CDP nos 3 temas)

- **Uma Biblioteca só.** Saiu a Biblioteca própria (`/bcos-temas/biblioteca`): o botão "Biblioteca" da Home abre a Biblioteca do Steam, a mesma do menu lateral, agora com o visual do tema por CSS (temas/*.css), sem trocar componentes. As abas e coleções do plugin Abas de Consoles (`abasbc-*`) e os outros plugins continuam funcionando. PS5: fundo azul-noite, abas em texto com traço branco, cards arredondados e contorno branco; Xbox: grafite, abas em botões retos, contorno verde; Switch: fundo do tema, abas em pílula, anel azul. Prints em previa/prints/v4.
- **Página do jogo única.** "•••" (PS5) e "Gerenciar jogo" (Xbox) não levam mais à página original do Steam: abrem um painel dentro da nossa página (PS5 menu flutuante; Xbox painel à direita; Switch lista ao lado da capa) com Configurar controle, Propriedades, Conquistas, Capturas de tela, Favoritos e Ocultar. Foco entra no 1º item ao abrir; B fecha e volta ao botão. Conferido na BC: controle abre "Configurações de controle" do jogo (`ShowControllerConfigurator`); Propriedades abre Atalho/Compatibilidade/Controle (`Navigator.AppProperties`); Conquistas (`Navigator.MyAchievements`); Mídia; Favoritos põe/tira (testado ida e volta); Ocultar (`SetAppsAsHidden`, testado e desfeito no Bomberman 64). "Arquivos do jogo" ficou de fora (no Gaming Mode não há gerenciador de arquivos útil).
- **Menu lateral com o tema** (janela própria do Steam, ~240 px): topo com avatar e nome (variáveis `--bct-usuario`/`--bct-avatar` postas pelo plugin, src/home/menu.ts), item focado em pílula branca (PS5), branco com barra verde e ícones verdes (Xbox), painel claro arredondado com ícones em bolinha azul (Switch). O Steam tem dois módulos de classes quase iguais para esse menu (com e sem jogo aberto): seletores com chave negativa `!AppColumn` (novo no resolvedor) e regras para os dois (`Menu.*`/`MenuJ.*`). As regras do menu usam `!important` (o foco do Steam tinha mais especificidade).

## 0.4.0 — 06/12/2026 (instalada na BC às 21:10; testada por CDP, falta o teste no controle)

- **Troca de tema pelo painel aplica na hora.** Causa: a Home/Biblioteca/página do jogo já abertas guardavam o layout antigo (só redesenhavam ao sair e voltar), por isso parecia que o tema "não aplicava" e era preciso desligar e religar. Agora as telas assinam a troca e redesenham com o layout novo. Conferido na BC com a Home aberta: Nebulosa → Arena → Confete Claro → Confete Escuro → Nebulosa, CSS, atributos e layout trocando juntos.
- **Tela de carregamento ao abrir um jogo** (src/home/carregando.ts): fundo escuro, o card quadrado do jogo no centro, um anel de luz girando em volta e o nome com "Carregando...". Cor e cantos de cada tema (Switch com anel azul/vermelho). Vale para qualquer jeito de abrir (nossa Home, página do Steam, atalho) via `RegisterForGameActionStart`. Some quando a janela do jogo ganha o foco (`RegisterForFocusChangeEvents`), se o jogo fechar/der erro, ou após 90 s. Medido: Bomberman 64 abriu em ~7 s e a tela sumiu junto (o "fim da ação" do Steam chega em 0,4 s, cedo demais, por isso não é usado).
- **Sons de navegação do tema** (src/home/sons.ts): navegar, selecionar, voltar, menu, aba e iniciar. Ganchos no mesmo ponto em que o Steam toca os sons da interface (`m_AudioPlaybackManager.PlayAudioURL`, o mesmo do Audio Loader); os sons de aviso, conquista, volume e teclado continuam os do Steam. Sons **sintetizados** no estilo de cada console (suave e vítreo no PS5, clique seco no Xbox, "pop" no Switch), sem copiar áudio de ninguém. Troca por arquivo em `settings/bcos-temas/sons/<tema>/` (docs/SONS.md), botão "Recarregar sons trocados" e chave "Sons de navegação do tema" no painel. Valem também com "Telas do Steam".
- Diagnóstico pelo CDP: `bctMudar({...})` (mesmo caminho do painel) e `bctSons("navegar")`.

## 0.3.0 — 06/12/2026 (instalada e testada na TV da BC às 19:10–19:21)

- Teste na TV (prints em previa/prints/tv-0.3.0/): Home, Biblioteca e página do jogo nos 3 temas; música do Ghost of Yōtei extraída do .zar e tocando (35%); para ao sair da Home.
- Corrigido no teste: foco começava na aba "Jogos" (agora no 1º jogo / no "Jogar"); cartões do PS5 subiram (barra de botões do Steam cobria);
  barra de cima do Steam voltava na Biblioteca/página do jogo (a marca do <html> era apagada pela tela que saía); Biblioteca desenhava 3.695 itens
  (agora só ~28, as linhas perto do foco); música seguia tocando fora da Home (vigia de 1 s só enquanto toca); atalho sem arte mostra o nome.
- Visto: recarregar o plugin 2× em menos de 3 min liga o modo de segurança (como projetado).

- **Telas próprias de cada console** (src/home/), aprovadas na prévia (previa/prints/v2-*, v3-*):
  - Home (`/library/home`): PS5 com fila no alto, nome ao lado e logo discreto acima do "Jogar"; Xbox com blocos e nome dentro, contorno verde; Switch 2 com quadrados grandes, balão com o nome e barra de ícones coloridos.
  - Biblioteca própria (`/bcos-temas/biblioteca`): grade de cada console. A Biblioteca do Steam continua no menu.
  - Página do jogo (`/library/app/:appid`): visual de cada console; "Opções do Steam" abre a página original.
  - Card quadrado = arte larga + logo do jogo (o Steam não tem arte quadrada; a capa em pé cortava).
  - Contorno e brilho novos no item focado (branco no PS5, verde no Xbox, degradê no Switch) e reflexo que passa uma vez.
- **Música do jogo na Home, automática**: usa a música de tela inicial que vem dentro do jogo (PS4/PS5 `sce_sys/snd0.at9`, inclusive dentro de `.zar`; PS3 `SND0.AT3`; PSP em pasta). O backend acha o jogo pelo atalho do Steam (`shortcuts.vdf`), converte uma vez com o ffmpeg para `.ogg` (até 60 s) e guarda em `settings/bcos-temas/cache-musica/`. Conferido na BC 06/12 (só /tmp): Ghost of Yōtei e Demon's Souls (.zar), Uncharted 2 (PS3), CUSA03745 (PS4); ~2 s na 1ª vez, depois instantâneo. Para os outros jogos, **manual**: arquivo com o nome do jogo em `musicas/` (ex.: `Bloodborne.mp3`; acento, maiúscula e parênteses não importam; appid também vale), com prioridade sobre o automático e lido de novo a cada abertura da Home. Tutorial em `docs/MUSICA.md`. Sem APIs de música na internet (decisão de 06/12: Deezer/YouTube descartados). Toca 1,5 s depois de parar no jogo, com fade, só na Home; para ao jogar ou quando a Big Picture some. Nada é baixado. Precisa do python3 3.14 (módulo zstd) e do ffmpeg do sistema.
- Cabeçalho do Steam escondido só enquanto uma tela própria está na frente (`html[data-bct-hp]`, seletor Topo.Barra).
- Removido dos temas o CSS que remexia a Home do Steam (0.2.0): agora é inerte.
- A conferir na BC: `collectionStore.allAppsCollection` (lista de todos os jogos), rota de conquistas, `preferredFocus`/foco inicial, cabeçalho escondido, sobreposição do rodapé do Steam.

## 0.2.0 — 06/12/2026

- **Home de cada console** (com "Home do tema" ligada):
  - Nebulosa (PS5): arte do jogo em tela cheia; fila de ícones pequenos no alto, o focado bem maior e os seguintes abrem espaço.
  - Arena (Xbox): arte em tela cheia; fila de blocos na parte de baixo, o focado bem maior; contorno verde.
  - Confete (Switch 2): fundo claro com toque de azul e rosa nos cantos (ou escuro), sem arte; ícones grandes no meio; contorno azul com folga. Começa no Claro.
- Conferido na TV (06/12, 16:54–17:00): fila ocupa a largura toda (o Steam fixa a largura no elemento: `!important`), focado cresce sem ser cortado (folga em cima da fila), contorno do tema vence o `:focus` do Steam nas capas.
- Modo de segurança disparou ao recarregar duas vezes em 3 min (funcionou como projetado).
- O verificador aceita `.gpfocuswithin:not(:first-child) ~ .Panel` só para "itens depois do focado" na fila da Home.

## 0.1.0 — 06/12/2026 (primeira versão instalada na BC)

- Temas Nebulosa / PlayStation 5, Arena / Xbox Series e Confete / Nintendo Switch 2 (Claro e Escuro).
- Recolor no lugar da paleta do Steam (sem regras de sobrescrita), fonte trocada via FontFace (Inter e Nunito embutidas, OFL).
- Aplica também no Menu principal e no Acesso rápido.

- Motor: 2 `<style>` por janela, variáveis CSS para ajustes finos, seletores lógicos resolvidos em tempo de execução, Desligar tudo, modo de segurança, diagnóstico.
- Compilador de temas com lint de desempenho (`scripts/dev/compilar_temas.py`) e testes (`tests/test_lint.py`).
- Script de emergência `scripts/bc/bcos-temas-desligar.sh`.
- Fase 0: medições do custo dos temas do CSS Loader (`docs/MEDICOES.md`).
