# -*- coding: utf-8 -*-
"""Constantes do PPC de SI/UFLA e regras da CEPE 98/2026.

Espelha src/ppc.js, src/integralizacao.js e src/regras.js. Mantidos em paridade
pelos testes de ferramentas/test_paridade.py.
"""

TOTAL_PPC = 3000.67
EIXOS = {
    "obrigatorios": ("Componentes obrigatórios", 1983),
    "eletivos":     ("Componentes eletivos", 284),
    "ace":          ("ACE — extensão", 310),
    "tcc_estagio":  ("TCC / Estágio", 340),
    "ccc":          ("CCC — complementares", 84),
}
SOMA_EIXOS = sum(h for _, h in EIXOS.values())
DIVERGENCIA = round(SOMA_EIXOS - TOTAL_PPC, 2)

FRACAO_GATE_TCC = 0.60
HORAS_GATE_TCC = round(TOTAL_PPC * FRACAO_GATE_TCC, 2)
COMPONENTE_TCC = "TCC1448"

SEMESTRES_PADRAO, SEMESTRES_MAXIMO = 8, 14
MAX_HORAS_AULA_SEMANAIS = 32
MIN_ELETIVAS_ADM_HUMANAS = 204
ACE_POR_SEMESTRE = -(-EIXOS["ace"][1] // 5)
CCC_POR_SEMESTRE = -(-EIXOS["ccc"][1] // 5)

SITUACOES = {
    "AP": ("Aprovado", True, False),
    "EC": ("Em curso", False, False),
    "RN": ("Reprovado por nota", False, True),
    "RF": ("Reprovado por frequência", False, True),
    "RA": ("Reprovado por abandono", False, True),
    "CC": ("Trancamento parcial", False, False),
}
REPROVACOES = ("RN", "RF", "RA")


def resumo(componentes):
    eixos = {}
    for eid, (rotulo, exigido) in EIXOS.items():
        eixos[eid] = {"id": eid, "rotulo": rotulo, "exigido": exigido,
                      "concluido": 0.0, "emCurso": 0.0}
    for c in componentes:
        e = eixos.get(c["eixo"])
        if e is None:
            raise ValueError(f"{c.get('codigo')}: eixo inválido {c.get('eixo')!r}")
        if SITUACOES[c["situacao"]][1]:
            e["concluido"] += c["horas"]
        elif c["situacao"] == "EC":
            e["emCurso"] += c["horas"]

    for e in eixos.values():
        e["concluido"] = round(e["concluido"], 2)
        e["emCurso"] = round(e["emCurso"], 2)
        e["aCumprir"] = round(max(0, e["exigido"] - e["concluido"]), 2)
        e["excedente"] = round(max(0, e["concluido"] - e["exigido"]), 2)
        e["percentual"] = round(100 * min(1, e["concluido"] / e["exigido"]), 1)

    concluido = round(sum(e["concluido"] for e in eixos.values()), 2)
    aproveitado = round(sum(min(e["concluido"], e["exigido"]) for e in eixos.values()), 2)
    faltam = round(max(0, HORAS_GATE_TCC - aproveitado), 2)

    return {
        "eixos": eixos,
        "total": {
            "exigido": TOTAL_PPC, "concluido": concluido, "aproveitado": aproveitado,
            "emCurso": round(sum(e["emCurso"] for e in eixos.values()), 2),
            "aCumprir": round(max(0, TOTAL_PPC - aproveitado), 2),
            "percentual": round(100 * min(1, aproveitado / TOTAL_PPC), 2),
        },
        "gateTcc": {"exigido": HORAS_GATE_TCC, "atual": aproveitado,
                    "faltam": faltam, "liberado": faltam == 0},
    }


def rendimento_insuficiente(p):
    return p["cra"] < 60 and p["reprovacoes"] >= p["aprovacoes"]


def tentativas_por_componente(componentes):
    mapa = {}
    for c in componentes:
        if c["situacao"] not in REPROVACOES:
            continue
        m = mapa.setdefault(c["codigo"], {"codigo": c["codigo"], "nome": c["nome"],
                                          "total": 0, "abandonos": 0})
        m["total"] += 1
        if c["situacao"] == "RA":
            m["abandonos"] += 1
    return list(mapa.values())


def art171(componentes, periodos=()):
    por = tentativas_por_componente(componentes)
    insuf = [p for p in periodos if rendimento_insuficiente(p)]
    com3 = [c for c in por if c["total"] >= 3]
    com4ra = [c for c in por if c["total"] >= 4 and c["abandonos"] >= 1]
    abandonos = sum(1 for c in componentes if c["situacao"] == "RA")

    hip = [
        ("I", "rendimento insuficiente em 4 períodos letivos, consecutivos ou não",
         len(insuf), 4, [p["rotulo"] for p in insuf]),
        ("II", "3 reprovações em um mesmo componente, em 2 ou mais componentes",
         len(com3), 2, [f"{c['codigo']} ({c['total']})" for c in com3]),
        ("III", "4 reprovações em um componente, ao menos uma por abandono",
         len(com4ra), 1, [f"{c['codigo']} ({c['total']}, {c['abandonos']} RA)" for c in com4ra]),
        ("IV", "pelo menos 5 reprovações por abandono", abandonos, 5, []),
    ]
    out = []
    for hid, crit, atual, limite, det in hip:
        enq = atual >= limite
        out.append({"id": hid, "criterio": crit, "atual": atual, "limite": limite,
                    "detalhe": det, "enquadrado": enq,
                    "faltaPara": max(0, limite - atual),
                    "proximo": (not enq) and atual > 0 and (limite - atual) == 1})
    return {"hipoteses": out, "enquadrado": any(h["enquadrado"] for h in out),
            "automatico": False}


def recuperacao(c):
    if c["situacao"] not in REPROVACOES:
        return []
    nota, freq = c.get("nota"), c.get("frequencia")
    if nota is None or freq is None:
        return []
    f40, f50, fok = 40 <= nota <= 59, 50 <= nota <= 59, freq >= 75
    portas = [("Avaliação adicional", 129, f40 and fok),
              ("Avaliação suplementar", 130, f40 and fok),
              ("Vaga especial", 128, f50 and c["situacao"] != "RF"),
              ("Turma-E", 131, f40 and fok)]
    return [{"estrategia": e, "artigo": a, "notaRegistrada": 60}
            for e, a, ok in portas if ok]


def perda_prioridade(componentes):
    mapa = {}
    for c in componentes:
        if c["situacao"] == "RA":
            mapa[c["codigo"]] = mapa.get(c["codigo"], 0) + 1
    return [{"codigo": k, "abandonos": v, "prescreve": False} for k, v in mapa.items()]


def proximo_semestre(rotulo):
    ano, periodo = (int(x) for x in rotulo.split("/"))
    return f"{ano}/2" if periodo == 1 else f"{ano + 1}/1"


def distribui(total, n):
    if n <= 0 or total <= 0:
        return [0] * max(0, n)
    base, sobra = divmod(total, n)
    return [base + (1 if i < sobra else 0) for i in range(n)]


def projeta(pendentes, horas_concluidas=0.0, semestre_inicial="2027/1",
            ace_restante=0, ccc_restante=0, max_semestres=12,
            max_horas_semanais=MAX_HORAS_AULA_SEMANAIS):
    fila = []
    avisos = []
    for c in pendentes:
        hs = c.get("horasAulaSemanais") or max(1, round(c["horas"] / 17))
        if hs > max_horas_semanais:
            avisos.append(f"{c['codigo']} exige {hs} h-aula semanais e não cabe no teto de {max_horas_semanais}.")
            continue
        fila.append({**c, "horasSemanais": hs})

    concluidos_em, semestres = {}, []
    acumulado, restantes, rotulo = horas_concluidas, list(fila), semestre_inicial

    while restantes and len(semestres) < max_semestres:
        i = len(semestres)
        disponiveis = [c for c in restantes
                       if all(p in concluidos_em and concluidos_em[p] < i
                              for p in c.get("prerequisitos", []))]
        alocados, carga = [], 0
        for c in disponiveis:
            if carga + c["horasSemanais"] > max_horas_semanais:
                continue
            if c["codigo"] == COMPONENTE_TCC and acumulado < HORAS_GATE_TCC:
                continue
            alocados.append(c)
            carga += c["horasSemanais"]

        if not alocados:
            travados = disponiveis or restantes
            avisos.append(f"Nenhum componente coube em {rotulo}. Pendentes travados: "
                          + ", ".join(c["codigo"] for c in travados[:4])
                          + (f" e mais {len(travados) - 4}" if len(travados) > 4 else "") + ".")
            break

        for c in alocados:
            concluidos_em[c["codigo"]] = i
        cods = {c["codigo"] for c in alocados}
        restantes = [c for c in restantes if c["codigo"] not in cods]
        acumulado += sum(c["horas"] for c in alocados)

        semestres.append({"rotulo": rotulo, "componentes": alocados,
                          "horasAulaSemanais": carga,
                          "folga": max_horas_semanais - carga,
                          "ace": 0, "ccc": 0, "horasAoFim": 0, "percentualAoFim": 0})
        rotulo = proximo_semestre(rotulo)

    if restantes:
        avisos.append(f"{len(restantes)} componente(s) não couberam em {max_semestres} semestres.")

    alvo = min(max_semestres, max(len(semestres),
                                  -(-ace_restante // ACE_POR_SEMESTRE) if ace_restante else 0,
                                  -(-ccc_restante // CCC_POR_SEMESTRE) if ccc_restante else 0))
    while len(semestres) < alvo:
        semestres.append({"rotulo": rotulo, "componentes": [], "horasAulaSemanais": 0,
                          "folga": max_horas_semanais, "ace": 0, "ccc": 0,
                          "horasAoFim": 0, "percentualAoFim": 0})
        rotulo = proximo_semestre(rotulo)

    ace = distribui(ace_restante, len(semestres))
    ccc = distribui(ccc_restante, len(semestres))
    corrente = horas_concluidas
    for i, s in enumerate(semestres):
        s["ace"], s["ccc"] = ace[i], ccc[i]
        corrente += sum(c["horas"] for c in s["componentes"]) + s["ace"] + s["ccc"]
        s["horasAoFim"] = round(corrente, 2)
        s["percentualAoFim"] = round(100 * min(1, corrente / TOTAL_PPC), 2)

    tcc = next((s for s in semestres
                if any(c["codigo"] == COMPONENTE_TCC for c in s["componentes"])), None)
    return {"semestres": semestres, "avisos": avisos, "naoAlocados": restantes,
            "horasConcluidas": horas_concluidas,
            "colacao": semestres[-1]["rotulo"] if semestres else None,
            "tcc": {"semestre": tcc["rotulo"], "percentualAoFim": tcc["percentualAoFim"]} if tcc else None}


def verifica(proj, max_horas_semanais=MAX_HORAS_AULA_SEMANAIS):
    problemas, vistos = [], {}
    for i, s in enumerate(proj["semestres"]):
        if s["horasAulaSemanais"] > max_horas_semanais:
            problemas.append(f"{s['rotulo']}: {s['horasAulaSemanais']} h-aula semanais "
                             f"excedem o teto de {max_horas_semanais} (art. 55).")
        neste = {c["codigo"] for c in s["componentes"]}
        for c in s["componentes"]:
            if not c.get("codigo"):
                problemas.append(f"{s['rotulo']}: componente sem código.")
            if not c.get("nome"):
                problemas.append(f"{s['rotulo']}: {c.get('codigo')} sem nome completo.")
            for p in c.get("prerequisitos", []):
                if p in neste:
                    problemas.append(f"{s['rotulo']}: {c['codigo']} está no mesmo semestre do pré-requisito {p}.")
                elif p not in vistos:
                    problemas.append(f"{s['rotulo']}: {c['codigo']} alocado sem o pré-requisito {p} concluído antes.")
        for c in s["componentes"]:
            vistos[c["codigo"]] = i

    if proj.get("tcc"):
        idx = next(i for i, s in enumerate(proj["semestres"]) if s["rotulo"] == proj["tcc"]["semestre"])
        antes = proj["semestres"][idx - 1]["horasAoFim"] if idx > 0 else proj.get("horasConcluidas", 0)
        if antes < HORAS_GATE_TCC:
            problemas.append(f"{COMPONENTE_TCC} alocado em {proj['tcc']['semestre']}, com {antes} h "
                             f"integralizadas — abaixo das {HORAS_GATE_TCC} h exigidas (60% do curso).")
    return {"ok": not problemas, "problemas": problemas}
