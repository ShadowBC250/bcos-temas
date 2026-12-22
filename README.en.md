<p align="center"><b>BCOS Temas</b></p>

<p align="center">
  <b>Complete, lightweight themes for Steam's Gaming Mode, built for smoothness.</b><br>
  Home, Library, game page, menu, sounds and loading screen in the style of a console.
</p>

<p align="center">
  <a href="https://github.com/ShadowBC250/bcos-temas/releases/latest"><img alt="Version" src="https://img.shields.io/github/v/release/ShadowBC250/bcos-temas?label=version&color=3b7bff"></a>
  <img alt="Decky Loader" src="https://img.shields.io/badge/Decky%20Loader-plugin-555">
  <a href="LICENSE"><img alt="GPL-3.0" src="https://img.shields.io/badge/license-GPL--3.0-2ea44f"></a>
</p>

<p align="center"><a href="README.md">Português</a> · <b>English</b></p>

---

## What it is

**BCOS Temas** is a [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) plugin that replaces the look
of Steam's Gaming Mode (Big Picture) with a complete theme, in a single plugin, without CSS Loader. It was built and
measured on a modest machine (AMD BC-250 running CachyOS): no heavy blur, filters, 3D or looping animations.

| Theme | Inspired by |
|---|---|
| **Nebulosa** | the PlayStation 5 interface |
| **Arena** | the Xbox Series dashboard |
| **Confete** (Light / Dark) | the Nintendo Switch 2 HOME menu |
| **Prisma** | original theme: "glass" panels floating over the game art |
| **Custom** | starts from any of the four |

## Screenshots

| | Home | Game page | Library |
|---|---|---|---|
| **Nebulosa** | <img src="docs/prints/nebulosa-home.jpg" width="300"> | <img src="docs/prints/nebulosa-jogo.jpg" width="300"> | <img src="docs/prints/nebulosa-biblioteca.jpg" width="300"> |
| **Arena** | <img src="docs/prints/arena-home.jpg" width="300"> | <img src="docs/prints/arena-jogo.jpg" width="300"> | <img src="docs/prints/arena-biblioteca.jpg" width="300"> |
| **Confete** | <img src="docs/prints/confete-home.jpg" width="300"> | <img src="docs/prints/confete-jogo.jpg" width="300"> | <img src="docs/prints/confete-biblioteca.jpg" width="300"> |
| **Prisma** | <img src="docs/prints/prisma-home.jpg" width="300"> | <img src="docs/prints/prisma-jogo.jpg" width="300"> | <img src="docs/prints/prisma-biblioteca.jpg" width="300"> |

<p align="center"><img src="docs/prints/prisma-home.jpg" width="820"><br><sub>Prisma, the new theme in 0.7.0</sub></p>

The interface text is in Brazilian Portuguese.

| Switch emulator (Nebulosa) | Updates list (Prisma) |
|---|---|
| <img src="docs/prints/nebulosa-emulador.jpg" width="440"> | <img src="docs/prints/prisma-atualizacoes.jpg" width="440"> |

<sub>The emulator and updates screens above use sample data.</sub>

## Features

**Screens**
- **Own Home** for each theme: recent games row, featured game art, clock and shortcuts.
- **Favorites shortcut** on the Home of all 4 themes: goes straight to Steam's Favorites collection.
- **Steam Library** in the theme's style: square cards with the game's art and logo, 8 per row, themed focus ring.
  Tabs and collections from other plugins (e.g. Abas de Consoles) keep working.
- **Single game page**: "Play" and the options (controller, properties, achievements, screenshots, favorites,
  hide) live there, in a console-style panel.
- **Update games through Nexo** (optional): with the Nexo launcher and its nexo-ponte plugin, games with a new
  version get an "Update" badge and an "Update" option with progress and Cancel. With Nexo 1.7.1 and nexo-ponte
  0.2.0, the game's "•••" menu also offers **Switch version** and **Delete old versions**. Without them, nothing changes.
- **Emulators and updates** (optional; needs Nexo 1.7.2 and nexo-ponte 0.3.0): for a PS5 game that Nexo runs
  through an emulator, **Switch emulator** picks which one opens it. On the Home, a corner notice shows how many
  updates are available and opens the list of games and emulators, to update one at a time.
- **Your plugins' options**: "More options", at the end of the game's "•••" menu, brings what other plugins add to
  Steam's menu (e.g. SteamGridDB's "Change Game Artwork..."), in the theme's style.
  On the December 2026 Steam client this option is hidden for now.
- Steam's **side menu** follows the theme.
- **Loading screen** when a game starts: the game's card with a spinning ring, gone when the game opens.

**Sound and music**
- **Navigation sounds** in each theme's style, synthesized by the plugin itself (no console audio). You can use
  your own: see [docs/SONS.md](docs/SONS.md).
- **Game music on the Home**: PS5, PS4 and PS3 games already ship theirs; for others, drop an audio file named after
  the game in a folder. See [docs/MUSICA.md](docs/MUSICA.md).

**Tweaks** on top of any theme: accent color, font, text size, cover corners, Home layout (the theme's or Steam's)
and effects.

## Requirements

- Linux with **Steam Gaming Mode** (SteamOS, CachyOS Handheld, Bazzite, etc.).
- **Decky Loader 3.x** installed.
- Tested on an AMD BC-250 with CachyOS and Decky Loader 3.3.1.

## Install

1. In Gaming Mode, open the Decky menu (**...** button) → **Settings** gear.
2. Under **General**, turn on **Developer mode**.
3. Open the **Developer** tab → **Install Plugin from URL** and paste:

   ```
   https://github.com/ShadowBC250/bcos-temas/releases/latest/download/bcos-temas.zip
   ```

   Or download [`bcos-temas.zip`](https://github.com/ShadowBC250/bcos-temas/releases/latest) and use
   **Install Plugin from ZIP File**.
4. Confirm. **BCOS Temas** shows up in the Decky list: open it, pick a theme and turn it on.

## Update

Repeat step 3 of **Install** with the same link: it always points to the newest version. Your choices (theme,
tweaks, music and sounds) live in `~/homebrew/settings/bcos-temas/` and are kept.

## Uninstall

Decky menu → gear → **Plugins** → on **BCOS Temas**' three dots, **Uninstall**. Steam goes back to its normal look.

## Emergency

If something looks wrong, use **Desligar tudo** (turn everything off) in the plugin panel. Without the panel, over
SSH (no sudo), download and run the emergency script. It turns the theme off right away and keeps it off after a
reboot:

```
curl -fsSL -o desligar.sh https://raw.githubusercontent.com/ShadowBC250/bcos-temas/main/scripts/bc/bcos-temas-desligar.sh
bash desligar.sh
```

## Build from source

```
npm ci
npm run build              # builds dist/index.js
python scripts/dev/empacotar.py   # builds out/bcos-temas.zip
```

## License

GPL-3.0-or-later. Credits and references in [CREDITS.md](CREDITS.md). History in [CHANGELOG.md](CHANGELOG.md).

PlayStation, Xbox and Nintendo Switch are trademarks of their respective owners. This is an independent, free
project, not affiliated with, sponsored or endorsed by Sony, Microsoft or Nintendo. The themes are only inspired by
the visual style of those interfaces: they include no logos, icons, fonts, sounds or images from them.
