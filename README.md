<p align="center"><b>BCOS Temas</b></p>

<p align="center">
  <b>Temas completos e leves para o Modo Jogo do Steam, feitos pensando em fluidez.</b><br>
  Home, Biblioteca, página do jogo, menu, sons e tela de carregamento no estilo de um console.
</p>

<p align="center">
  <a href="https://github.com/ShadowBC250/bcos-temas/releases/latest"><img alt="Versão" src="https://img.shields.io/github/v/release/ShadowBC250/bcos-temas?label=vers%C3%A3o&color=3b7bff"></a>
  <img alt="Decky Loader" src="https://img.shields.io/badge/Decky%20Loader-plugin-555">
  <a href="LICENSE"><img alt="GPL-3.0" src="https://img.shields.io/badge/licen%C3%A7a-GPL--3.0-2ea44f"></a>
</p>

<p align="center"><b>Português</b> · <a href="README.en.md">English</a></p>

---

## O que é

O **BCOS Temas** é um plugin para o [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) que troca
o visual do Modo Jogo (Big Picture) do Steam por um tema completo, num plugin só, sem depender do CSS Loader.
Foi feito e medido numa máquina modesta (AMD BC-250 com CachyOS): nada de blur pesado, filtros, 3D ou animação
em loop.

| Tema | Inspirado em |
|---|---|
| **Nebulosa** | interface do PlayStation 5 |
| **Arena** | painel do Xbox Series |
| **Confete** (Claro / Escuro) | menu HOME do Nintendo Switch 2 |
| **Prisma** | tema próprio: painéis de "vidro" flutuando sobre a arte do jogo |
| **Customizado** | começa de um dos quatro |

## Prints

| | Home | Página do jogo | Biblioteca |
|---|---|---|---|
| **Nebulosa** | <img src="docs/prints/nebulosa-home.jpg" width="300"> | <img src="docs/prints/nebulosa-jogo.jpg" width="300"> | <img src="docs/prints/nebulosa-biblioteca.jpg" width="300"> |
| **Arena** | <img src="docs/prints/arena-home.jpg" width="300"> | <img src="docs/prints/arena-jogo.jpg" width="300"> | <img src="docs/prints/arena-biblioteca.jpg" width="300"> |
| **Confete** | <img src="docs/prints/confete-home.jpg" width="300"> | <img src="docs/prints/confete-jogo.jpg" width="300"> | <img src="docs/prints/confete-biblioteca.jpg" width="300"> |
| **Prisma** | <img src="docs/prints/prisma-home.jpg" width="300"> | <img src="docs/prints/prisma-jogo.jpg" width="300"> | <img src="docs/prints/prisma-biblioteca.jpg" width="300"> |

<p align="center"><img src="docs/prints/prisma-home.jpg" width="820"><br><sub>Prisma, o tema novo da 0.7.0</sub></p>

| Trocar emulador (Nebulosa) | Lista de atualizações (Prisma) |
|---|---|
| <img src="docs/prints/nebulosa-emulador.jpg" width="440"> | <img src="docs/prints/prisma-atualizacoes.jpg" width="440"> |

<sub>As telas de emulador e de atualizações acima usam dados de exemplo.</sub>

## Funcionalidades

**Telas**
- **Home própria** de cada tema: fileira de jogos recentes, arte do jogo em destaque, relógio e atalhos (no Prisma, a barra lateral de ícones também é navegável pelo controle).
- **Atalho Favoritos** na Home dos 4 temas: abre direto a coleção Favoritos do Steam.
- **Biblioteca do Steam** no estilo do tema: cards quadrados com a arte e o logo do jogo, 8 por linha (7 no Prisma), contorno de
  foco do tema. Continua funcionando com as abas e coleções de outros plugins (ex.: Abas de Consoles).
- **Página do jogo** única: "Jogar" e as opções (controle, propriedades, conquistas, capturas, favoritos,
  ocultar) ficam nela, num painel no estilo do console.
- **Atualizar jogo pelo Nexo** (opcional): com o launcher Nexo e o plugin dele (nexo-ponte) instalados, os jogos
  com versão nova ganham o selo "Update" e a opção "Atualizar" com barra de progresso e Cancelar. Sem eles,
  nada muda. Com o Nexo 1.7.1 e a nexo-ponte 0.2.0, os "•••" do jogo também trazem **Trocar versão** e
  **Apagar versões antigas** (escolhe a versão instalada que o jogo abre; apaga as antigas mostrando o espaço
  liberado).
- **Emuladores e atualizações** (opcional; precisa do Nexo 1.7.2 e da nexo-ponte 0.3.0): num jogo de PS5 que o Nexo
  abre por emulador, **Trocar emulador** escolhe em qual ele abre. Na Home, um aviso no canto mostra quantas
  atualizações há e abre a lista de jogos e emuladores, para atualizar um por vez.
- **Opções dos seus plugins**: "Mais opções", no fim do "•••" do jogo, traz o que outros plugins põem no menu do
  Steam (ex.: "Alterar Arte do Jogo..." do SteamGridDB), com o visual do tema.
  Na Steam de dezembro/2026 essa opção fica escondida por enquanto.
- **Menu lateral** do Steam com o tema.
- **Tela de carregamento** ao abrir um jogo: o card do jogo com um anel girando, que some quando o jogo abre.

**Som e música**
- **Sons de navegação** no estilo de cada tema, sintetizados pelo próprio plugin (nenhum áudio de console).
  Dá para usar os seus: veja [docs/SONS.md](docs/SONS.md).
- **Música do jogo na Home**: jogos de PS5, PS4 e PS3 já trazem a sua; para os outros, ponha um áudio com o nome
  do jogo numa pasta. Veja [docs/MUSICA.md](docs/MUSICA.md).

**Ajustes** por cima de qualquer tema: cor de destaque, fonte, tamanho do texto, cantos das capas, arrumação da
Home (do tema ou a do Steam) e efeitos.

## Requisitos

- Linux com o **Modo Jogo do Steam** (SteamOS, CachyOS Handheld, Bazzite etc.).
- **Decky Loader 3.x** instalado.
- Testado na AMD BC-250 com CachyOS e Decky Loader 3.3.1.

## Instalar

1. No Modo Jogo, abra o menu do Decky (botão **...**) → engrenagem **Configurações**.
2. Em **Geral**, ligue o **Modo desenvolvedor**.
3. Abra a aba **Desenvolvedor** → **Instalar plugin a partir de URL** e cole:

   ```
   https://github.com/ShadowBC250/bcos-temas/releases/latest/download/bcos-temas.zip
   ```

   Ou baixe o [`bcos-temas.zip`](https://github.com/ShadowBC250/bcos-temas/releases/latest) e use
   **Instalar plugin a partir de ZIP**.
4. Confirme a instalação. O **BCOS Temas** aparece na lista do Decky: abra, escolha o tema e ligue.

O tema escolhido fica salvo: se o Steam reiniciar (por exemplo, um emulador sem memória), ele volta sozinho.

## Atualizar

Repita o passo 3 de **Instalar** com o mesmo link: ele sempre aponta para a versão mais nova. As suas escolhas
(tema, ajustes, músicas e sons) ficam em `~/homebrew/settings/bcos-temas/` e não se perdem.

## Desinstalar

Menu do Decky → engrenagem → **Plugins** → nos três pontinhos do **BCOS Temas**, **Desinstalar**. O Steam volta
ao visual normal.

## Emergência

Se algo ficar estranho, no painel do plugin use **Desligar tudo**. Sem acesso ao painel, por SSH (sem sudo),
baixe e rode o script de emergência. Ele desliga o tema na hora e mantém desligado depois de reiniciar:

```
curl -fsSL -o desligar.sh https://raw.githubusercontent.com/ShadowBC250/bcos-temas/main/scripts/bc/bcos-temas-desligar.sh
bash desligar.sh
```

## Compilar a partir do código

```
npm ci
npm run build              # gera dist/index.js
python scripts/dev/empacotar.py   # gera out/bcos-temas.zip
```

## Licença

GPL-3.0-or-later. Créditos e referências em [CREDITS.md](CREDITS.md). Histórico em [CHANGELOG.md](CHANGELOG.md).

PlayStation, Xbox e Nintendo Switch são marcas de seus respectivos donos. Este projeto é independente, gratuito e
não é afiliado, patrocinado nem aprovado pela Sony, Microsoft ou Nintendo. Os temas só se inspiram no estilo
visual dessas interfaces: não incluem logotipos, ícones, fontes, sons ou imagens delas.
