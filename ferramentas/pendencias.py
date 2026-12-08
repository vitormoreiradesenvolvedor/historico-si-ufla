"""Pendências da matriz 202301G014 — porte Python de src/pendencias.js.

O gerador do Diagnóstico usa este módulo; a ferramenta web usa o de JavaScript.
test_paridade.py prova que os dois devolvem o mesmo resultado.
"""

import json
import os

from regras_ppc import EIXOS, SITUACOES


def _exigido(eixo):
    """EIXOS guarda (rótulo, horas exigidas) — o índice 1 é a carga."""
    return EIXOS[eixo][1]


def _conclui(situacao):
    """SITUACOES guarda (rótulo, conclui, reprova) — o índice 1 é o conclui."""
    s = SITUACOES.get(situacao)
    return bool(s and s[1])

_AQUI = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(_AQUI, "matriz_202301G014.json"), encoding="utf-8") as fh:
    MATRIZ = json.load(fh)

POR_CODIGO = {c["codigo"]: c for c in MATRIZ["componentes"]}


def por_codigo(codigo):
    return POR_CODIGO.get(codigo)


def _lancados(historico):
    """Concluído ou em curso: nos dois casos não é pendência."""
    vistos = set()
    for c in historico:
        if _conclui(c["situacao"]) or c["situacao"] == "EC":
            vistos.add(c["codigo"])
    return vistos


def _horas_no_eixo(c):
    """O Currículo Pleno publica carga em hora-aula; a tabela de eixos do PPC publica
    o TCC/Estágio na mesma hora-aula (340) e os demais eixos em hora-relógio. Quem
    manda sobre quanto um eixo exige é o PPC; a matriz manda sobre qual componente é
    e quanto ele vale. Sem este ajuste, aprovar a matriz inteira pararia em 94,33%
    do eixo de TCC/Estágio e o curso nunca fecharia 100%."""
    if c["codigo"] == "TCC1448":
        return _exigido("tcc_estagio")
    return c["horas"]


def obrigatorios_pendentes(historico):
    vistos = _lancados(historico)
    saida = []
    for c in MATRIZ["componentes"]:
        if c["grupo"] != "obrigatoria" or c["codigo"] in vistos:
            continue
        saida.append({
            "codigo": c["codigo"],
            "nome": c["nome"],
            "eixo": c["eixo"],
            "horas": _horas_no_eixo(c),
            "horasAula": c["horasAula"],
            "horasAulaSemanais": c["horasAulaSemanais"],
            "prerequisitos": [p for p in c["prerequisitos"] if p in POR_CODIGO],
        })
    return saida


def _horas_relogio_eletivas(historico):
    total = 0.0
    for c in historico:
        if not _conclui(c["situacao"]):
            continue
        m = POR_CODIGO.get(c["codigo"])
        if m and m["grupo"] in ("eletiva_a", "eletiva_b"):
            total += m["horas"]
    return round(total, 2)


def deficit_eletivas(historico):
    feito = {"a": 0, "b": 0}
    for c in historico:
        if not _conclui(c["situacao"]):
            continue
        m = POR_CODIGO.get(c["codigo"])
        if not m:
            continue
        if m["grupo"] == "eletiva_a":
            feito["a"] += m["horasAula"]
        elif m["grupo"] == "eletiva_b":
            feito["b"] += m["horasAula"]

    exig = MATRIZ["exigenciaHorasAula"]
    falta_a = max(0, exig["eletivasSubgrupoA"] - feito["a"])
    falta_b = max(0, exig["eletivasSubgrupoB"] - feito["b"])
    falta_total = max(0, exig["eletivas"] - feito["a"] - feito["b"])
    return {
        "concluidoSubgrupoA": feito["a"],
        "concluidoSubgrupoB": feito["b"],
        "faltaSubgrupoA": falta_a,
        "faltaSubgrupoB": falta_b,
        "faltaLivre": max(0, falta_total - falta_a - falta_b),
        "faltaTotal": falta_total,
    }


_ROTULOS = {
    "ELETIVA-A": "Subgrupo A (Computação)",
    "ELETIVA-B": "Subgrupo B (Adm., Economia e Humanas)",
    "ELETIVA": "qualquer subgrupo",
}


def reserva_eletivas(historico, horas_por_bloco=68):
    """Horas reservadas no eixo de eletivos sem fingir saber qual eletiva será cursada."""
    d = deficit_eletivas(historico)
    blocos = []
    # A reserva precisa fechar o eixo de eletivos do PPC (284 h), não a soma
    # convertida dos mínimos de subgrupo (283,33 h): a diferença de 0,67 h é o
    # arredondamento já registrado em ppc.js e não deve virar pendência eterna.
    relogio_restante = max(0.0, _exigido("eletivos") - _horas_relogio_eletivas(historico))
    for rotulo, falta in (("ELETIVA-A", d["faltaSubgrupoA"]),
                          ("ELETIVA-B", d["faltaSubgrupoB"]),
                          ("ELETIVA", d["faltaLivre"])):
        i = 1
        while falta > 0:
            horas_aula = min(horas_por_bloco, falta)
            horas_relogio = round(horas_aula * 50 / 60, 2)
            blocos.append({
                "codigo": f"{rotulo}-{i}",
                "nome": f"Eletiva a escolher — {_ROTULOS[rotulo]}",
                "eixo": "eletivos",
                "horas": horas_relogio,
                "horasAula": horas_aula,
                "horasAulaSemanais": round(horas_aula / 17),
                "prerequisitos": [],
                "reserva": True,
            })
            relogio_restante = round(relogio_restante - horas_relogio, 2)
            falta -= horas_aula
            i += 1
    # Sobra de arredondamento entra no último bloco, para o eixo fechar exato.
    if blocos and relogio_restante > 0:
        blocos[-1]["horas"] = round(blocos[-1]["horas"] + relogio_restante, 2)
    return blocos


def pendentes(historico):
    return obrigatorios_pendentes(historico) + reserva_eletivas(historico)
