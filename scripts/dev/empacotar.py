#!/usr/bin/env python3
# SPDX-License-Identifier: GPL-3.0-or-later
"""Gera out/bcos-temas.zip no formato que o Decky instala ("Instalar plugin a partir de zip").

Pré-requisito: npm run build. Confere que não vai nenhum arquivo de imagem/fonte/áudio não previsto
(revisão legal, PRD CA-12).
"""

import json
import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
ARQUIVOS = ["plugin.json", "package.json", "main.py", "LICENSE", "CREDITS.md", "README.md", "dist/index.js", "backend/musica_jogo.py"]
PROIBIDO = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp3", ".ogg", ".wav", ".webm", ".mp4", ".ttf", ".otf"}


def main() -> int:
    faltam = [a for a in ARQUIVOS if not (RAIZ / a).exists()]
    if faltam:
        print("faltam:", faltam, file=sys.stderr)
        return 1
    fontes = sorted((RAIZ / "fontes").glob("*")) if (RAIZ / "fontes").exists() else []
    extras = [f for f in fontes if f.suffix in (".woff2", ".txt")]
    ruins = [f.name for f in fontes if f.suffix.lower() in PROIBIDO]
    if ruins:
        print("arquivos não permitidos no pacote:", ruins, file=sys.stderr)
        return 1
    versao = json.loads((RAIZ / "package.json").read_text(encoding="utf-8"))["version"]
    out = RAIZ / "out" / "bcos-temas.zip"
    out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for a in ARQUIVOS:
            z.write(RAIZ / a, f"bcos-temas/{a}")
        for f in extras:
            z.write(f, f"bcos-temas/fontes/{f.name}")
    print(f"ok -> {out.relative_to(RAIZ)} (versão {versao}, {out.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
