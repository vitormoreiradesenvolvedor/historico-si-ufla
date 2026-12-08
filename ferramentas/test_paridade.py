# -*- coding: utf-8 -*-
"""Prova que o port Python e o motor JS devolvem o mesmo resultado.

O gerador do Diagnóstico usa o port Python; a ferramenta web usa o motor JS.
Se divergirem, o PDF entregue não bate com o que a tela mostrou.
"""
import json
import pathlib
import subprocess
import unittest

import pendencias as pend
import regras_ppc as r

AQUI = pathlib.Path(__file__).parent
FIX = json.loads((AQUI / "fixtures_paridade.json").read_text(encoding="utf-8"))


def saida_js():
    out = subprocess.run(["node", str(AQUI / "paridade.mjs")],
                         capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


class Paridade(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.js = saida_js()
        cls.comps = FIX["componentes"]
        cls.proj_py = r.projeta(
            FIX["pendentes"],
            horas_concluidas=FIX["projecao"]["horasConcluidas"],
            semestre_inicial=FIX["projecao"]["semestreInicial"],
            ace_restante=FIX["projecao"]["aceRestante"],
            ccc_restante=FIX["projecao"]["cccRestante"])

    def test_resumo_por_eixo(self):
        py, js = r.resumo(self.comps), self.js["resumo"]
        for eid in r.EIXOS:
            for campo in ("concluido", "emCurso", "aCumprir", "excedente", "percentual"):
                self.assertEqual(py["eixos"][eid][campo], js["eixos"][eid][campo],
                                 f"{eid}.{campo}")

    def test_totais_e_gate(self):
        py, js = r.resumo(self.comps), self.js["resumo"]
        self.assertEqual(py["total"], js["total"])
        self.assertEqual(py["gateTcc"], js["gateTcc"])

    def test_excedente_de_ace_nao_transborda(self):
        """400 h lançadas em ACE, 310 aproveitadas."""
        py = r.resumo(self.comps)
        self.assertEqual(py["eixos"]["ace"]["excedente"], 90)
        self.assertEqual(py["total"]["concluido"] - py["total"]["aproveitado"], 90)

    def test_art171(self):
        py = r.art171(self.comps, FIX["periodos"])
        js = self.js["art171"]
        self.assertEqual(py["enquadrado"], js["enquadrado"])
        for a, b in zip(py["hipoteses"], js["hipoteses"]):
            self.assertEqual((a["id"], a["atual"], a["limite"], a["enquadrado"], a["proximo"]),
                             (b["id"], b["atual"], b["limite"], b["enquadrado"], b["proximo"]))

    def test_art171_pega_o_caso_real_das_fixtures(self):
        """GCC180 e MAT102 com 3 reprovações cada fecham a hipótese II."""
        py = r.art171(self.comps, FIX["periodos"])
        h2 = next(h for h in py["hipoteses"] if h["id"] == "II")
        self.assertTrue(h2["enquadrado"])
        self.assertEqual(h2["atual"], 2)

    def test_recuperacao(self):
        py = [[c["codigo"], c["nota"], [x["artigo"] for x in r.recuperacao(c)]]
              for c in self.comps]
        self.assertEqual(py, self.js["recuperacao"])

    def test_perda_de_prioridade(self):
        self.assertEqual(r.perda_prioridade(self.comps), self.js["perdaPrioridade"])

    def test_projecao(self):
        js = self.js["projecao"]
        self.assertEqual(self.proj_py["colacao"], js["colacao"])
        self.assertEqual(self.proj_py["tcc"], js["tcc"])
        self.assertEqual(self.proj_py["avisos"], js["avisos"])
        py_sem = [[s["rotulo"], [c["codigo"] for c in s["componentes"]],
                   s["horasAulaSemanais"], s["ace"], s["ccc"],
                   s["horasAoFim"], s["percentualAoFim"]] for s in self.proj_py["semestres"]]
        self.assertEqual(py_sem, js["semestres"])

    def test_verificacao(self):
        self.assertEqual(r.verifica(self.proj_py), self.js["verifica"])

    def test_projecao_respeita_as_travas(self):
        v = r.verifica(self.proj_py)
        self.assertTrue(v["ok"], v["problemas"])
        self.assertTrue(all(s["horasAulaSemanais"] <= 32 for s in self.proj_py["semestres"]))
        self.assertEqual(sum(s["ace"] for s in self.proj_py["semestres"]), 310)
        self.assertEqual(sum(s["ccc"] for s in self.proj_py["semestres"]), 84)


if __name__ == "__main__":
    unittest.main(verbosity=2)


class ParidadePendencias(unittest.TestCase):
    """A lista de pendências da matriz tem de ser a mesma nos dois motores."""

    @classmethod
    def setUpClass(cls):
        cls.js = saida_js()["pendencias"]
        cls.comps = FIX["componentes"]

    def test_obrigatorios_pendentes(self):
        py = pend.obrigatorios_pendentes(self.comps)
        js = self.js["obrigatorios"]
        self.assertEqual([c["codigo"] for c in py], [c["codigo"] for c in js])
        for a, b in zip(py, js):
            self.assertEqual(
                (a["nome"], a["eixo"], a["horas"], a["horasAula"],
                 a["horasAulaSemanais"], a["prerequisitos"]),
                (b["nome"], b["eixo"], b["horas"], b["horasAula"],
                 b["horasAulaSemanais"], b["prerequisitos"]), a["codigo"])

    def test_deficit_eletivas(self):
        self.assertEqual(pend.deficit_eletivas(self.comps), self.js["deficit"])

    def test_reserva_eletivas(self):
        py, js = pend.reserva_eletivas(self.comps), self.js["reserva"]
        self.assertEqual(len(py), len(js))
        for a, b in zip(py, js):
            self.assertEqual(a, b)

    def test_matriz_identica_nos_dois_lados(self):
        """src/matriz.js é gerado do JSON: os dois lados leem o mesmo dado."""
        js_total = sum(c["horasAula"] for c in self.js["obrigatorios"])
        py_total = sum(c["horasAula"] for c in pend.obrigatorios_pendentes(self.comps))
        self.assertEqual(py_total, js_total)
        self.assertEqual(len(pend.MATRIZ["componentes"]), 123)
