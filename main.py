# SPDX-License-Identifier: GPL-3.0-or-later
"""BCOS Temas — backend Decky mínimo.

Só guarda a configuração em disco (settings/bcos-temas/config.json) e o contador do modo de
segurança. Não fala com o Steam, não roda nada em segundo plano (PLANO §1.1, §1.7).
"""

import asyncio
import base64
import glob
import struct
import subprocess
import json
import os
import re
import time
import unicodedata

import decky

PASTA = os.environ.get("DECKY_PLUGIN_SETTINGS_DIR") or getattr(decky, "DECKY_PLUGIN_SETTINGS_DIR", ".")
CONFIG = os.path.join(PASTA, "config.json")
GUARDA = os.path.join(PASTA, "guarda.json")
JANELA_S = 180  # 2 cargas em menos de 3 min sem a marca "estável" = modo de segurança
MAX_BYTES = 256 * 1024
MUSICAS = os.path.join(PASTA, "musicas")
TIPOS_MUSICA = {".ogg": "audio/ogg", ".opus": "audio/ogg", ".mp3": "audio/mpeg", ".m4a": "audio/mp4"}
MAX_MUSICA = 8 * 1024 * 1024  # 8 MB por arquivo: tema de jogo, não álbum inteiro
CACHE_MUSICA = os.path.join(PASTA, "cache-musica")
SONS = os.path.join(PASTA, "sons")
NOMES_SONS = ("navegar", "selecionar", "voltar", "menu", "aba", "iniciar")
TIPOS_SOM = {".ogg": "audio/ogg", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".opus": "audio/ogg", ".m4a": "audio/mp4"}
MAX_SOM = 1024 * 1024  # som de menu é curto
EXTRATOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend", "musica_jogo.py")
_atalhos: dict = {"mtime": None, "mapa": {}}
_sem_musica: set = set()  # appids já procurados sem sucesso (zera quando os atalhos mudam)


def _base64(caminho: str, mime: str):
    try:
        if os.path.getsize(caminho) > MAX_MUSICA:
            decky.logger.warning("música grande demais (>8 MB): %s", caminho)
            return None
        with open(caminho, "rb") as f:
            return {"mime": mime, "b64": base64.b64encode(f.read()).decode("ascii")}
    except OSError:
        return None


def _chave(texto: str) -> str:
    """Nome comparável: sem acento, sem maiúscula, sem pontuação e sem o que vem entre parênteses
    ("Ghost of Yōtei (KytyPS5 BC250)" -> "ghostofyotei")."""
    texto = re.sub(r"[\(\[].*?[\)\]]", "", texto)
    texto = unicodedata.normalize("NFKD", texto)
    return "".join(c for c in texto.lower() if c.isalnum() and not unicodedata.combining(c))


def _musica_manual(appid: int, nome: str):
    """Arquivo posto pelo usuário em musicas/: "<nome do jogo>.<ext>" ou "<appid>.<ext>"."""
    try:
        arquivos = os.listdir(MUSICAS)
    except OSError:
        return None
    alvo = _chave(nome)
    for arq in sorted(arquivos):
        base, ext = os.path.splitext(arq)
        mime = TIPOS_MUSICA.get(ext.lower())
        if mime and (base == str(appid) or (alvo and _chave(base) == alvo)):
            return os.path.join(MUSICAS, arq), mime
    return None


def _vdf(b: bytes, i: int = 0):
    """shortcuts.vdf (VDF binário do Steam)."""
    d = {}
    while True:
        t = b[i]
        i += 1
        if t == 8:
            return d, i
        j = b.index(b"\0", i)
        k = b[i:j].decode("utf-8", "replace").lower()
        i = j + 1
        if t == 0:
            d[k], i = _vdf(b, i)
        elif t == 1:
            j = b.index(b"\0", i)
            d[k] = b[i:j].decode("utf-8", "replace")
            i = j + 1
        elif t == 2:
            d[k] = struct.unpack("<i", b[i:i + 4])[0]
            i += 4
        else:
            raise ValueError(t)


def _caminhos(texto: str) -> list:
    out = []
    for a, b in re.findall(r'"([^"]+)"|(\S+)', texto):
        p = (a or b).strip()
        if len(p) > 2 and p[1] == ":" and p[2] in "/\\":  # caminho do Wine (Z:/home/...)
            p = p[2:].replace("\\", "/")
        if p.startswith("/") and not p.endswith(".sh"):
            out.append(p)
    return out


def _mapa_atalhos() -> dict:
    """appid (sem sinal) -> caminhos citados no atalho (Exe e opções de inicialização)."""
    casa = getattr(decky, "DECKY_USER_HOME", os.path.expanduser("~"))
    arqs = glob.glob(os.path.join(casa, ".local/share/Steam/userdata/*/config/shortcuts.vdf"))
    mtime = tuple(sorted(os.path.getmtime(a) for a in arqs))
    if mtime == _atalhos["mtime"]:
        return _atalhos["mapa"]
    mapa = {}
    for a in arqs:
        try:
            with open(a, "rb") as f:
                d, _ = _vdf(f.read())
        except (OSError, ValueError, IndexError):
            continue
        for s in d.get("shortcuts", {}).values():
            if not isinstance(s, dict):
                continue
            c = _caminhos(s.get("exe", "") + " " + s.get("launchoptions", ""))
            if c:
                mapa[s.get("appid", 0) & 0xFFFFFFFF] = c
    _atalhos["mtime"], _atalhos["mapa"] = mtime, mapa
    _sem_musica.clear()
    return mapa


def _extrair(appid: int, destino: str) -> bool:
    if appid in _sem_musica:
        return False
    caminhos = _mapa_atalhos().get(appid)
    if not caminhos:
        _sem_musica.add(appid)
        return False
    os.makedirs(CACHE_MUSICA, exist_ok=True)
    # O Decky roda com bibliotecas próprias; o python3/ffmpeg do sistema precisam do ambiente limpo.
    amb = {k: v for k, v in os.environ.items() if k not in ("LD_LIBRARY_PATH", "PYTHONHOME", "PYTHONPATH")}
    try:
        p = subprocess.run(["/usr/bin/python3", EXTRATOR, destino, *caminhos], capture_output=True, text=True,
                           timeout=90, env=amb)
    except (OSError, subprocess.TimeoutExpired) as e:
        decky.logger.warning("música do jogo %s: %s", appid, e)
        _sem_musica.add(appid)
        return False
    if p.returncode == 0 and os.path.isfile(destino):
        decky.logger.info("música do jogo %s extraída", appid)
        return True
    _sem_musica.add(appid)
    return False


def _ler(caminho: str, padrao):
    try:
        with open(caminho, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return padrao


def _gravar(caminho: str, dados) -> None:
    os.makedirs(PASTA, exist_ok=True)
    tmp = caminho + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=1)
    os.replace(tmp, caminho)


class Plugin:
    async def ler_config(self):
        return _ler(CONFIG, None)

    async def gravar_config(self, cfg: dict) -> bool:
        if not isinstance(cfg, dict) or len(json.dumps(cfg)) > MAX_BYTES:
            return False
        _gravar(CONFIG, cfg)
        return True

    async def carga(self) -> dict:
        """Chamado uma vez por carga do frontend. Diz se deve subir em modo de segurança."""
        g = _ler(GUARDA, {"cargas": [], "estavel": True})
        agora = time.time()
        cargas = [t for t in g.get("cargas", []) if agora - t < JANELA_S] + [agora]
        # 3 cargas seguidas sem estabilizar (o Steam reinicia 1-2 vezes sozinho às vezes). NÃO desliga o tema no
        # disco: antes ele ficava desligado para sempre depois de um reinício do Steam (relato de 09/12).
        seguranca = not g.get("estavel", True) and len(cargas) >= 3
        _gravar(GUARDA, {"cargas": cargas[-5:], "estavel": False, "seguranca": seguranca})
        if seguranca:
            decky.logger.warning("modo de segurança: %d cargas em %d s sem estabilizar", len(cargas), JANELA_S)
        return {"seguranca": seguranca}

    async def marcar_estavel(self) -> None:
        g = _ler(GUARDA, {})
        g["estavel"] = True
        g["cargas"] = []
        _gravar(GUARDA, g)

    async def exportar(self) -> str:
        cfg = _ler(CONFIG, None)
        destino = os.path.join(PASTA, "exportado.json")
        _gravar(destino, cfg)
        return destino

    async def importar(self) -> dict | None:
        cfg = _ler(os.path.join(PASTA, "exportado.json"), None)
        if isinstance(cfg, dict) and cfg.get("versao") == 1:
            _gravar(CONFIG, cfg)
            return cfg
        return None

    async def ler_musica(self, appid: int, nome: str = "") -> dict | None:
        """Música do jogo focado na Home. Ordem (docs/MUSICA.md):
        1. arquivo do usuário em musicas/ com o NOME do jogo (ou o appid);
        2. cache da música automática;
        3. música que vem dentro do jogo (achada e convertida uma vez por backend/musica_jogo.py)."""
        try:
            appid = int(appid)
        except (TypeError, ValueError):
            return None
        manual = _musica_manual(appid, str(nome or ""))
        if manual:
            return _base64(*manual)
        cache = os.path.join(CACHE_MUSICA, f"{appid}.ogg")
        if not os.path.isfile(cache) and not await asyncio.to_thread(_extrair, appid, cache):
            return None
        return _base64(cache, "audio/ogg")

    async def ler_sons(self, tema: str) -> dict:
        """Sons trocados pelo usuário para o tema (docs/SONS.md): sons/<tema>/<navegar|selecionar|...>.<ogg|mp3|wav>.
        Devolve só os que existem; o resto fica com o som sintetizado do tema."""
        tema = re.sub(r"[^a-z0-9_-]", "", str(tema or "").lower())
        pasta = os.path.join(SONS, tema)
        out = {}
        try:
            arquivos = os.listdir(pasta)
        except OSError:
            return out
        for arq in sorted(arquivos):
            base, ext = os.path.splitext(arq)
            base, ext = base.lower(), ext.lower()
            if base not in NOMES_SONS or ext not in TIPOS_SOM or base in out:
                continue
            caminho = os.path.join(pasta, arq)
            try:
                if os.path.getsize(caminho) > MAX_SOM:
                    decky.logger.warning("som grande demais (>1 MB): %s", caminho)
                    continue
                with open(caminho, "rb") as f:
                    out[base] = {"mime": TIPOS_SOM[ext], "b64": base64.b64encode(f.read()).decode("ascii")}
            except OSError:
                continue
        return out

    async def _main(self):
        os.makedirs(MUSICAS, exist_ok=True)
        for tema in ("nebulosa", "arena", "confete"):
            os.makedirs(os.path.join(SONS, tema), exist_ok=True)
        decky.logger.info("BCOS Temas carregado")

    async def _unload(self):
        pass
