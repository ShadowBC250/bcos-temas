# SPDX-License-Identifier: GPL-3.0-or-later
"""O lint de desempenho tem de reprovar cada efeito proibido (PRD RD-03) e aceitar os permitidos (RD-04)."""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts" / "dev"))
import compilar_temas as ct  # noqa: E402

REG = {"Mod.Chave": ["Chave"]}


def erros(css: str) -> list[str]:
    res = ct.Resultado()
    for r in ct.parse(css, "t.css"):
        ct.lint_regra(r, REG, res)
    return res.erros


class Proibidos(unittest.TestCase):
    CASOS = {
        "estrela": "* { color: red }",
        "has": ".a:has(.b) { color: red }",
        "irmao": ".a ~ .b { color: red }",
        "nth": ".a:nth-child(2) { color: red }",
        "backdrop": ".a { backdrop-filter: blur(4px) }",
        "filter": ".a { filter: drop-shadow(0 0 4px red) }",
        "3d": ".a { transform: perspective(600px) rotateY(5deg) }",
        "transition-all": ".a { transition: all .1s }",
        "transition-layout": ".a { transition: margin .1s }",
        "transition-lenta": ".a { transition: transform .4s }",
        "will-change": ".a { will-change: transform }",
        "overflow": ".a { overflow: hidden }",
        "animacao-fora-do-pulso": ".a { animation: x 1s infinite }",
        "pulso-rapido": 'html[data-bct-fx="pulso"] .a { animation: x 1s infinite }',
        "keyframes-layout": "@keyframes x { 0% { margin: 0 } 100% { margin: 4px } }",
        "sombra-sem-foco": ".a { box-shadow: 0 0 4px red }",
        "sombra-grande": ".a.gpfocus { box-shadow: 0 0 30px red }",
        "placeholder-desconhecido": ".%Mod.Outra% { color: red }",
        "import": "@import url(x.css);{}",
    }

    def test_reprova(self):
        for nome, css in self.CASOS.items():
            with self.subTest(nome):
                self.assertTrue(erros(css), f"{nome} deveria reprovar")


class Permitidos(unittest.TestCase):
    CSS = """
    /* @janelas sp,menu */
    .%Mod.Chave% { color: var(--bct-texto); border-radius: 6px }
    .a.gpfocus { box-shadow: 0 0 12px rgba(255,255,255,.3); transform: scale(1.05); transition: transform 120ms ease }
    .b { filter: none !important; backdrop-filter: none }
    html[data-bct-fx="pulso"] .a.gpfocus::after { animation: bct-pulso 2.4s ease-in-out infinite }
    @keyframes bct-pulso { 0%, 100% { opacity: 1 } 50% { opacity: .45 } }
    html:not([data-bct-fonte="steam"]) body { font-family: var(--bct-fonte) }
    """

    def test_aceita(self):
        self.assertEqual(erros(self.CSS), [])

    def test_janelas(self):
        regras = ct.parse(self.CSS, "t.css")
        self.assertEqual(regras[0].janelas, ("sp", "menu"))


if __name__ == "__main__":
    unittest.main()
