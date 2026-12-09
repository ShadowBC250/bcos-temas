# SPDX-License-Identifier: GPL-3.0-or-later
"""Acha a música de tela inicial que vem DENTRO do jogo e converte para .ogg (uma vez, com cache).

Rodado pelo python3 do sistema (precisa do módulo compression.zstd do Python 3.14 para ler .zar);
o backend do Decky chama este arquivo como subprocesso. Só lê os arquivos do jogo; só escreve no cache.

  PS4/PS5:  sce_sys/snd0.at9  (pasta do jogo ou dentro de um .zar)
  PS3:      PS3_GAME/SND0.AT3 (pasta .ps3dir) ou SND0.AT3 na pasta do jogo instalado (dev_hdd0/game/<id>)
  PSP:      PSP_GAME/SND0.AT3 só em pasta extraída (ISO/CSO/CHD ficam de fora: caro demais abrir)

Uso: python3 musica_jogo.py <saida.ogg> <caminho1> [caminho2 ...]
Sai 0 e imprime "ok" se gerou; 1 e imprime o motivo se não achou.
"""
import os
import struct
import subprocess
import sys
import tempfile

RELATIVOS = ["sce_sys/snd0.at9", "PS3_GAME/SND0.AT3", "PSP_GAME/SND0.AT3", "SND0.AT3", "snd0.at9"]
MAX_SEG = 60  # a música da tela inicial já é curta; corta em 60 s por garantia
MAX_ENTRADA = 16 * 1024 * 1024


# ----------------------------------------------------------------- ZArchive (.zar, formato do Cemu)
class Zar:
    BLOCO = 64 * 1024
    POR_REGISTRO = 16
    MAGICO = 0x169F52D6

    def __init__(self, caminho):
        self.f = open(caminho, "rb")
        self.f.seek(-144, os.SEEK_END)
        rod = self.f.read(144)
        sec = struct.unpack(">12Q", rod[:96])
        versao, magico = struct.unpack(">II", rod[136:144])
        if magico != self.MAGICO:
            raise ValueError("não é .zar")
        self.dados_off = sec[0]
        self.regs = self._ler(sec[2], sec[3])
        self.nomes = self._ler(sec[4], sec[5])
        self.arvore = self._ler(sec[6], sec[7])

    def _ler(self, off, tam):
        self.f.seek(off)
        return self.f.read(tam)

    def _nome(self, off):
        if off == 0x7FFFFFFF:
            return ""
        b0 = self.nomes[off]
        if b0 & 0x80:
            n = (b0 & 0x7F) | (self.nomes[off + 1] << 7)
            off += 2
        else:
            n = b0
            off += 1
        return self.nomes[off:off + n].decode("utf-8", "replace")

    def _entrada(self, i):
        e = self.arvore[i * 16:(i + 1) * 16]
        nt, a, b, c, d = struct.unpack(">IIIHH", e)
        arquivo = bool(nt & 0x80000000)
        nome = self._nome(nt & 0x7FFFFFFF)
        if arquivo:
            return nome, True, (d << 32) | a, (c << 32) | b  # offset, tamanho
        return nome, False, a, b  # índice inicial, quantidade

    def achar(self, rel):
        idx = 0
        partes = [p for p in rel.split("/") if p]
        for k, parte in enumerate(partes):
            nome, arq, ini, qtd = self._entrada(idx)
            if arq:
                return None
            prox = None
            for j in range(ini, ini + qtd):
                n2, arq2, _, _ = self._entrada(j)
                if n2.lower() == parte.lower():
                    prox = j
                    break
            if prox is None:
                return None
            idx = prox
        nome, arq, off, tam = self._entrada(idx)
        return (off, tam) if arq else None

    def _bloco(self, n):
        from compression import zstd  # Python 3.14

        r = n // self.POR_REGISTRO
        reg = self.regs[r * 40:(r + 1) * 40]
        base = struct.unpack(">Q", reg[:8])[0]
        tams = struct.unpack(">16H", reg[8:])
        k = n % self.POR_REGISTRO
        off = base + sum(t + 1 for t in tams[:k])
        tam = tams[k] + 1
        self.f.seek(self.dados_off + off)
        bruto = self.f.read(tam)
        return bruto if tam == self.BLOCO else zstd.decompress(bruto)

    def ler(self, off, tam):
        out = bytearray()
        while tam > 0:
            n, dentro = divmod(off, self.BLOCO)
            bloco = self._bloco(n)[dentro:dentro + tam]
            out += bloco
            off += len(bloco)
            tam -= len(bloco)
        return bytes(out)


def _de_zar(caminho):
    z = Zar(caminho)
    for rel in RELATIVOS:
        r = z.achar(rel)
        if r and 0 < r[1] <= MAX_ENTRADA:
            return z.ler(*r), os.path.splitext(rel)[1]
    return None


def _de_pasta(caminho):
    bases = [caminho]
    for _ in range(3):  # .../PS3_GAME/USRDIR/EBOOT.BIN -> sobe até a raiz do jogo
        caminho = os.path.dirname(caminho)
        bases.append(caminho)
    for base in bases:
        if not os.path.isdir(base):
            continue
        for rel in RELATIVOS:
            c = os.path.join(base, rel)
            if os.path.isfile(c) and 0 < os.path.getsize(c) <= MAX_ENTRADA:
                with open(c, "rb") as f:
                    return f.read(), os.path.splitext(rel)[1]
    return None


def achar(caminhos):
    for c in caminhos:
        try:
            r = _de_zar(c) if c.lower().endswith(".zar") and os.path.isfile(c) else _de_pasta(c)
        except Exception:  # arquivo estranho: segue para o próximo
            r = None
        if r:
            return r
    return None


def main():
    saida, caminhos = sys.argv[1], sys.argv[2:]
    r = achar(caminhos)
    if not r:
        print("sem música no jogo")
        return 1
    dados, ext = r
    with tempfile.NamedTemporaryFile(suffix=ext.lower()) as tmp:
        tmp.write(dados)
        tmp.flush()
        p = subprocess.run(
            ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", tmp.name, "-t", str(MAX_SEG), "-vn",
             "-c:a", "libvorbis", "-q:a", "3", saida + ".tmp.ogg"],
            capture_output=True, text=True, timeout=60,
        )
    if p.returncode != 0 or not os.path.isfile(saida + ".tmp.ogg"):
        print("ffmpeg falhou: " + p.stderr.strip()[:200])
        return 1
    os.replace(saida + ".tmp.ogg", saida)
    print("ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
