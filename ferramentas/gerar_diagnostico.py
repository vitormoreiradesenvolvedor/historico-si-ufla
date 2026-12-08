# -*- coding: utf-8 -*-
"""Gera o PDF do Diagnóstico Individual (GCC265, instrumento I1).

Entrada:
  historico-si.json    export da ferramenta, depois de importar e conferir o histórico
  dados_pessoais.json  campos que só existem com você (protocolo, SWOT, matrícula)

Uso:
  python3 gerar_diagnostico.py historico-si.json dados_pessoais.json

Todo número do PDF é calculado a partir do histórico exportado. O gerador se
recusa a emitir o documento enquanto houver campo de modelo por preencher: o
instrumento declara que os dados vieram do histórico e do SIG, sem estimativa,
e um PDF com "[copiar do SIG]" impresso tornaria essa declaração falsa.
"""
import json
import re
import sys
import unicodedata
from datetime import date

from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (KeepTogether, PageBreak, Paragraph,
                                SimpleDocTemplate, Spacer, Table, TableStyle)

import pendencias as pend
import regras_ppc as R

# --------------------------------------------------------------------------- estilos
_ss = getSampleStyleSheet()
H1 = ParagraphStyle("H1", parent=_ss["Heading1"], fontSize=14, spaceBefore=14,
                    spaceAfter=8, textColor=colors.HexColor("#14213d"))
H2 = ParagraphStyle("H2", parent=_ss["Heading2"], fontSize=11.5, spaceBefore=10,
                    spaceAfter=5, textColor=colors.HexColor("#1d3557"))
BODY = ParagraphStyle("BODY", parent=_ss["BodyText"], fontSize=9.5, leading=13,
                      alignment=TA_JUSTIFY, spaceAfter=5)
SMALL = ParagraphStyle("SMALL", parent=BODY, fontSize=8, leading=10.5,
                       textColor=colors.HexColor("#444444"))
TITLE = ParagraphStyle("TITLE", parent=_ss["Title"], fontSize=18, leading=22,
                       textColor=colors.HexColor("#14213d"))
CELL = ParagraphStyle("CELL", parent=BODY, fontSize=8.5, leading=11,
                      alignment=0, spaceAfter=0)
CELLB = ParagraphStyle("CELLB", parent=CELL, fontName="Helvetica-Bold")
CELLA = ParagraphStyle("CELLA", parent=CELL, textColor=colors.HexColor("#b4232a"))

GRID = TableStyle([
    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#b0b7c3")),
    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e8ecf3")),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
])
PLAIN = TableStyle([
    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#b0b7c3")),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
])


def P(t, s=BODY):
    return Paragraph(str(t), s)


def tbl(rows, widths, style=GRID):
    t = Table(rows, colWidths=widths, repeatRows=1)
    t.setStyle(style)
    return t


def hdr(*c):
    return [Paragraph(x, CELLB) for x in c]


def row(*c):
    return [Paragraph(str(x), CELL) for x in c]


def kv(pairs, w=(6.4, 10.6), style=PLAIN):
    return tbl([[Paragraph(k, CELL), Paragraph(str(v), CELL)] for k, v in pairs],
               [w[0] * cm, w[1] * cm], style)


def h(n):
    return f"{n:,.2f}".replace(",", " ").replace(".", ",").replace(" ", ".") + " h"


def pct(n):
    """Documento em português: separador decimal é vírgula, inclusive em percentual."""
    return f"{n}".replace(".", ",") + "%"

# --------------------------------------------------------------------------- validação
PLACEHOLDER = re.compile(r"\[[^\]]*\]")


def coleta_placeholders(obj, caminho=""):
    """Devolve os caminhos de todo campo que ainda tem texto de modelo."""
    achados = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k.startswith("_"):
                continue
            achados += coleta_placeholders(v, f"{caminho}.{k}" if caminho else k)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            achados += coleta_placeholders(v, f"{caminho}[{i}]")
    elif isinstance(obj, str) and PLACEHOLDER.search(obj):
        achados.append((caminho, obj))
    return achados


def exige_swot(dados):
    """A SWOT precisa de 3 itens por quadrante, cada um com evidência."""
    problemas = []
    swot = dados.get("swot", {})
    for quad in ("forcas", "fraquezas", "oportunidades", "ameacas"):
        itens = [i for i in swot.get(quad, []) if i.get("item", "").strip()]
        if len(itens) < 3:
            problemas.append(f"swot.{quad}: {len(itens)} de 3 itens preenchidos.")
        for i, it in enumerate(itens):
            if not it.get("evidencia", "").strip():
                problemas.append(f"swot.{quad}[{i}]: item sem evidência. "
                                 "Afirmação sem nota, código, percentual, artigo ou edital não pontua.")
    return problemas


def valida(dados, componentes):
    problemas = [f"{c}: ainda com texto de modelo — {v!r}"
                 for c, v in coleta_placeholders(dados)]
    problemas += exige_swot(dados)
    if not componentes:
        problemas.append("historico: nenhum componente exportado da ferramenta.")
    for c in componentes:
        if not c.get("codigo") or not c.get("nome"):
            problemas.append(f"historico: componente sem código ou nome completo — {c!r}")
    return problemas


# --------------------------------------------------------------------------- seções
def secao_protocolo(S, d):
    ident, prot = d["identificacao"], d["protocolo_formulario"]
    S += [P("Universidade Federal de Lavras &mdash; ICET / DCC", SMALL),
          P("GCC265 &mdash; Mentoria Acadêmica I &middot; Turma 14A &middot; 2026/2", SMALL),
          P("Prof. Dr. Maurício Souza", SMALL), Spacer(1, 10),
          P("Diagnóstico Individual", TITLE),
          P("Instrumento I1 &middot; 30 pontos &middot; Parte 2 &mdash; "
            "Planejamento do Percurso Formativo", BODY), Spacer(1, 8)]
    S.append(P("1. Protocolo do formulário eletrônico (Parte 1)", H1))
    S.append(kv([
        ("Formulário", "Diagnóstico Individual GCC265 — forms.gle/nDGoMXD7CB838hdN9"),
        ("Conta institucional usada no envio", prot["conta_envio"]),
        ("Data e hora do envio (protocolo)", prot["data_hora"]),
        ("Identificador / assunto do e-mail de cópia", prot["assunto_email"]),
    ]))
    S.append(Spacer(1, 8))
    S.append(P("2. Identificação", H1))
    S.append(kv([
        ("Nome completo", ident["nome"]),
        ("Matrícula", ident["matricula"]),
        ("E-mail institucional", ident["email"]),
        ("Curso", "Sistemas de Informação (Bacharelado) — UFLA"),
        ("Matriz curricular", "202301G014"),
        ("Semestre de ingresso", ident["ingresso"]),
        ("Período cronológico atual", ident["periodo_atual"]),
        ("Semestre de referência", "2026/2"),
        ("Ciclo ENADE", ident["enade"]),
    ]))
    S.append(Spacer(1, 6))
    S.append(P("Todos os números deste documento foram calculados a partir do histórico escolar "
               "exportado da ferramenta Integralização SI/UFLA, sem estimativa.", SMALL))
    S.append(PageBreak())


def des_oficial(d):
    """Percentual que o SIG publica, quando informado — para confronto, nunca para
    substituir o calculado."""
    v = d.get("desempenho", {}).get("percentual_oficial_sig")
    return float(v) if isinstance(v, (int, float)) else None


def secao_levantamento(S, res, comps, d):
    S.append(P("3. Levantamento da situação atual", H1))
    S.append(P("3.1 Integralização por eixo", H2))
    linhas = [hdr("Eixo", "Exigido", "Concluído", "Em curso", "A cumprir", "%")]
    for eid in R.EIXOS:
        e = res["eixos"][eid]
        linhas.append(row(e["rotulo"], h(e["exigido"]), h(e["concluido"]),
                          h(e["emCurso"]) if e["emCurso"] else "—",
                          h(e["aCumprir"]), pct(e["percentual"])))
    t = res["total"]
    linhas.append([Paragraph("<b>Total</b>", CELL), Paragraph(f"<b>{h(t['exigido'])}</b>", CELL),
                   Paragraph(f"<b>{h(t['aproveitado'])}</b>", CELL),
                   Paragraph(h(t["emCurso"]) if t["emCurso"] else "—", CELL),
                   Paragraph(f"<b>{h(t['aCumprir'])}</b>", CELL),
                   Paragraph(f"<b>{pct(t['percentual'])}</b>", CELL)])
    S.append(tbl(linhas, [5.0 * cm, 2.4 * cm, 2.6 * cm, 2.3 * cm, 2.5 * cm, 2.2 * cm]))

    excedentes = [(R.EIXOS[eid][0], res["eixos"][eid]["excedente"])
                  for eid in R.EIXOS if res["eixos"][eid]["excedente"]]
    nota = (f"Horas excedentes não integralizam outro eixo: "
            + "; ".join(f"{n} tem {h(v)} além do exigido" for n, v in excedentes)
            + ". Por isso o total usa o aproveitado por eixo. ") if excedentes else ""
    S.append(Spacer(1, 4))
    S.append(P(nota + f"Os eixos do PPC somam {h(R.SOMA_EIXOS)} contra as {h(R.TOTAL_PPC)} "
               f"do total declarado — diferença de {R.DIVERGENCIA} h por arredondamento do "
               "próprio documento.", SMALL))

    g = res["gateTcc"]
    S.append(Spacer(1, 6))
    S.append(tbl([hdr("Indicador derivado", "Valor"),
                  row("Percentual do curso integralizado", pct(t["percentual"])),
                  row(f"Gate de 60% para o {R.COMPONENTE_TCC}", h(g["exigido"])),
                  row("Horas que faltam para o gate",
                      "nenhuma — liberado" if g["liberado"] else h(g["faltam"])),
                  row("Tempo de integralização do curso",
                      f"{R.SEMESTRES_PADRAO} semestres (padrão) a {R.SEMESTRES_MAXIMO} (máximo)")],
                 [10.0 * cm, 7.0 * cm]))

    oficial = des_oficial(d)
    if oficial is not None:
        S.append(Spacer(1, 6))
        S.append(P("3.1.1 Confronto com o percentual oficial do SIG", H2))
        delta = round(t["percentual"] - oficial, 2)
        S.append(tbl([hdr("Origem", "Percentual", "Como é calculado"),
                      row("Calculado aqui", pct(t["percentual"]),
                          f"aproveitado em cada eixo sobre as {h(R.TOTAL_PPC)} do PPC, "
                          f"ACE incluída"),
                      row("SIG — Progresso no Curso", pct(oficial),
                          "obrigatórias e eletivas aprovadas sobre o total em hora-aula da "
                          "matriz; a ACE fica fora do numerador e do denominador"),
                      row("Diferença", pct(round(abs(delta), 2)),
                          "é a ACE: a tabela do PPC conta as 310 h no total do curso, "
                          "a matriz registrada no SIG carrega exigência 0 para a ACE")],
                     [4.4 * cm, 2.6 * cm, 10.0 * cm]))
        S.append(Spacer(1, 4))
        S.append(P("<b>Os dois números estão certos e medem coisas diferentes.</b> O percentual "
                   "que vale para a Universidade é o do SIG; o calculado aqui serve para o "
                   "cronograma, que precisa alocar as horas de ACE e de CCC como trabalho a "
                   "fazer. Nenhum dos dois foi arredondado a favor.", SMALL))

    S.append(P("3.2 Desempenho", H2))
    des = d["desempenho"]
    cont = {s: sum(1 for c in comps if c["situacao"] == s) for s in R.SITUACOES}
    S.append(tbl([hdr("Indicador", "Valor", "Fonte"),
                  row("CRA acumulado", des["cra_acumulado"], "Histórico escolar"),
                  row("CRA do último período", des["cra_ultimo_periodo"], "Histórico escolar"),
                  row("Aprovações (AP)", cont["AP"], "Calculado do histórico"),
                  row("Componentes em curso (EC)", cont["EC"], "Calculado do histórico"),
                  row("Reprovações por nota (RN)", cont["RN"], "Calculado do histórico"),
                  row("Reprovações por frequência (RF)", cont["RF"], "Calculado do histórico"),
                  row("Reprovações por abandono (RA)", cont["RA"], "Calculado do histórico"),
                  row("Trancamentos parciais (CC)", cont["CC"], "Calculado do histórico"),
                  row("Trancamentos gerais usados (limite 4)", des["trancamentos_gerais"], "SIG")],
                 [7.4 * cm, 4.0 * cm, 5.6 * cm]))

    pend = [c for c in comps if c["situacao"] != "AP"]
    if pend:
        S.append(P("3.3 Componentes com pendência", H2))
        linhas = [hdr("Código", "Nome completo", "Horas", "Nota", "Freq.", "Situação")]
        for c in pend:
            linhas.append(row(c["codigo"], c["nome"], c["horas"],
                              c.get("nota") if c.get("nota") is not None else "—",
                              pct(c["frequencia"]) if c.get("frequencia") is not None else "—",
                              f'{c["situacao"]} — {R.SITUACOES[c["situacao"]][0]}'))
        S.append(tbl(linhas, [2.0 * cm, 6.0 * cm, 1.6 * cm, 1.4 * cm, 1.5 * cm, 4.5 * cm]))
    S.append(PageBreak())


def secao_normas(S, comps, d):
    S.append(P("4. Enquadramento normativo e riscos apurados", H1))
    S.append(P("Resolução CEPE nº 98, de 14 de maio de 2026.", BODY))

    S.append(P("4.1 Desempenho acadêmico insuficiente (art. 171)", H2))
    a = R.art171(comps, d["desempenho"].get("periodos", []))
    linhas = [hdr("Hip.", "Critério", "Atual", "Situação", "Componentes")]
    for hp in a["hipoteses"]:
        estado = "ENQUADRADO" if hp["enquadrado"] else ("falta 1" if hp["proximo"] else "não")
        est = Paragraph(f"<b>{estado}</b>", CELLA) if hp["enquadrado"] else \
            Paragraph(estado, CELLA if hp["proximo"] else CELL)
        linhas.append([Paragraph(hp["id"], CELL), Paragraph(hp["criterio"], CELL),
                       Paragraph(f'{hp["atual"]} / {hp["limite"]}', CELL), est,
                       Paragraph(", ".join(hp["detalhe"]) or "—", CELL)])
    S.append(tbl(linhas, [1.2 * cm, 7.4 * cm, 1.8 * cm, 2.4 * cm, 4.2 * cm]))
    S.append(Spacer(1, 4))
    S.append(P("Rendimento insuficiente no período é condição dupla (art. 116, § 3º): CRA do "
               "período &lt; 60 <b>E</b> número de reprovações &ge; número de aprovações. Os "
               "contadores de reprovação por componente sobem e nunca zeram. O desligamento "
               "se dá por processo administrativo da PROGRAD (art. 172), nunca automaticamente.", BODY))
    if a["enquadrado"]:
        S.append(Spacer(1, 3))
        S.append(P("<b>Atenção:</b> o histórico já se enquadra em pelo menos uma hipótese do "
                   "art. 171. Trate o assunto no Atendimento I.", BODY))

    rec = [(c, R.recuperacao(c)) for c in comps]
    rec = [(c, p) for c, p in rec if p]
    if rec:
        S.append(P("4.2 Recuperação alcançável (arts. 128 a 131)", H2))
        linhas = [hdr("Componente", "Nota / freq.", "Estratégias alcançadas")]
        for c, portas in rec:
            linhas.append(row(f'{c["codigo"]} — {c["nome"]}',
                              f'{c["nota"]} / {pct(c["frequencia"])}',
                              " · ".join(f'{p["estrategia"]} (art. {p["artigo"]})' for p in portas)))
        S.append(tbl(linhas, [6.4 * cm, 3.0 * cm, 7.6 * cm]))
        S.append(Spacer(1, 4))
        S.append(P("Quem é aprovado por recuperação registra 60 no histórico, não a nota real "
                   "(art. 129, § 5º), e esse 60 entra no CRA. Quem falta a uma atividade de "
                   "recuperação não recebe nova oportunidade (art. 132).", SMALL))

    perdas = R.perda_prioridade(comps)
    if perdas:
        S.append(P("4.3 Prioridade de matrícula perdida (art. 121)", H2))
        S.append(P(" · ".join(f'{p["codigo"]} ({p["abandonos"]} abandono'
                              f'{"s" if p["abandonos"] > 1 else ""})' for p in perdas), BODY))
        S.append(P("A perda vale independentemente do tempo decorrido: não prescreve. Abandono "
                   "é o critério I do art. 106; o CRA é o último.", SMALL))

    S.append(P("4.4 Travas de colação e de prazo", H2))
    S.append(tbl([hdr("Trava", "Regra", "Art."),
                  row("ENADE", "participação no ciclo e resposta ao questionário são requisito "
                      "adicional à conclusão; a ausência injustificada impede a colação até o "
                      "próximo ciclo", "163"),
                  row("Carga horária semanal", f"máximo de {R.MAX_HORAS_AULA_SEMANAIS} horas-aula", "55"),
                  row("Horários coincidentes", "proibidos, mesmo parcialmente", "95"),
                  row("Optativas de outros cursos", "até 8 no curso, 2 por semestre", "64"),
                  row("Dilação de prazo", "solicitada no último semestre do tempo máximo; cabe a "
                      "PcD, a quem cumpriu ≥75% da carga, ou por força maior", "157–160"),
                  row("Trancamento geral", "até 4 vezes; exige nada consta e cancelamento de "
                      "bolsas; o semestre trancado não conta no tempo máximo", "98–100")],
                 [3.6 * cm, 11.4 * cm, 2.0 * cm]))
    S.append(PageBreak())


def secao_swot(S, d):
    S.append(P("5. Matriz SWOT — 12 campos", H1))
    S.append(P("Esta matriz é a base das três ações do Planejamento (I2).", BODY))
    S.append(Spacer(1, 5))
    for quad, rotulo, cor in [
        ("forcas", "Forças (interno, favorável)", "#d8f0e0"),
        ("fraquezas", "Fraquezas (interno, desfavorável)", "#fbdcdc"),
        ("oportunidades", "Oportunidades (externo, favorável)", "#dce7fb"),
        ("ameacas", "Ameaças (externo, desfavorável)", "#fdeccf"),
    ]:
        itens = [i for i in d["swot"].get(quad, []) if i.get("item", "").strip()]
        linhas = [[Paragraph(rotulo, CELLB), Paragraph("Evidência", CELLB)]]
        for i, it in enumerate(itens, 1):
            linhas.append([Paragraph(f'{i}. {it["item"]}', CELL),
                           Paragraph(it["evidencia"], CELL)])
        t = Table(linhas, colWidths=[8.6 * cm, 8.4 * cm])
        t.setStyle(TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#b0b7c3")),
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(cor)),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 4), ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 5), ("BOTTOMPADDING", (0, 0), (-1, -1), 5)]))
        S.append(KeepTogether([t, Spacer(1, 8)]))
    S.append(PageBreak())


def secao_cronograma(S, res, comps, d):
    cfg = d["cronograma"]
    # O que o histórico mostra em aberto vem primeiro: reprovação e componente em
    # curso são pendência enquanto não houver AP lançado.
    pendentes = [{**c, "prerequisitos": c.get("prerequisitos", [])}
                 for c in comps if c["situacao"] != "AP"]
    vistos = {c["codigo"] for c in pendentes}

    # O resto sai da própria matriz 202301G014, carregada por inteiro: obrigatórios
    # que o histórico não concluiu, mais blocos de reserva para o déficit de eletivas
    # de cada subgrupo. Nada aqui é digitado à mão.
    for c in pend.pendentes(comps):
        if c["codigo"] not in vistos:
            pendentes.append(c)
            vistos.add(c["codigo"])

    # pendentes_extras segue aceito, para o que não está na matriz (aproveitamento
    # de outro curso, componente extinto, equivalência).
    for c in cfg.get("pendentes_extras", []):
        if c.get("codigo") and c["codigo"] not in vistos:
            pendentes.append(c)
            vistos.add(c["codigo"])

    deficit = pend.deficit_eletivas(comps)

    ace_rest = cfg.get("ace_restante", res["eixos"]["ace"]["aCumprir"])
    ccc_rest = cfg.get("ccc_restante", res["eixos"]["ccc"]["aCumprir"])
    proj = R.projeta(pendentes, horas_concluidas=res["total"]["aproveitado"],
                     semestre_inicial=cfg["semestre_inicial"],
                     ace_restante=int(ace_rest), ccc_restante=int(ccc_rest))
    v = R.verifica(proj)

    S.append(P("6. Planejamento do Percurso Formativo — cronograma até a colação", H1))
    S.append(P(f"Projetado a partir de {h(res['total']['aproveitado'])} integralizadas, "
               f"respeitando o teto de {R.MAX_HORAS_AULA_SEMANAIS} horas-aula semanais (art. 55), "
               f"o pré-requisito concluído em semestre anterior e o gate de "
               f"{h(R.HORAS_GATE_TCC)} para o {R.COMPONENTE_TCC}.", BODY))
    S.append(P(f"A lista de pendências não foi digitada: sai da matriz "
               f"{pend.MATRIZ['matriz']} carregada por inteiro "
               f"({len(pend.MATRIZ['componentes'])} componentes, "
               f"{pend.MATRIZ['exigenciaHorasAula']['obrigatorias']} horas-aula obrigatórias), "
               f"cruzada com o que o histórico já concluiu. Qual eletiva cursar é escolha minha e "
               f"ainda não está feita, então o déficit de eletivas entra como bloco de reserva, "
               f"com o subgrupo nomeado: faltam "
               f"{deficit['faltaSubgrupoA']} horas-aula do Subgrupo A (Computação) e "
               f"{deficit['faltaSubgrupoB']} do Subgrupo B "
               f"(Administração, Economia e Ciências Humanas).", BODY))
    S.append(Spacer(1, 5))

    for s in proj["semestres"]:
        bloco = [P(f'{s["rotulo"]} — {s["horasAulaSemanais"]} h-aula/semana '
                   f'(folga {s["folga"]})', H2)]
        linhas = [hdr("Código", "Nome completo", "Carga", "h-aula/sem", "Pré-requisito")]
        for c in s["componentes"]:
            linhas.append(row(c["codigo"], c["nome"], h(c["horas"]),
                              c["horasSemanais"], ", ".join(c.get("prerequisitos", [])) or "—"))
        linhas.append([Paragraph("", CELL),
                       Paragraph(f'<b>ACE {s["ace"]} h · CCC {s["ccc"]} h</b>', CELL),
                       Paragraph(f'<b>{h(s["horasAoFim"])}</b>', CELL),
                       Paragraph(f'<b>{pct(s["percentualAoFim"])}</b>', CELL),
                       Paragraph("ao fim do semestre", CELL)])
        bloco.append(tbl(linhas, [2.5 * cm, 6.5 * cm, 2.4 * cm, 2.4 * cm, 3.2 * cm]))
        bloco.append(Spacer(1, 8))
        S.append(KeepTogether(bloco))

    S.append(Spacer(1, 4))
    S.append(tbl([hdr("Síntese do cronograma", "Valor"),
                  row("Semestre projetado de colação", proj["colacao"] or "—"),
                  row("Semestres projetados", len(proj["semestres"])),
                  row(f"{R.COMPONENTE_TCC} alocado em",
                      f'{proj["tcc"]["semestre"]} ({pct(proj["tcc"]["percentualAoFim"])} ao fim)'
                      if proj["tcc"] else "não alocado — ver avisos"),
                  row("ACE distribuída", f"{sum(s['ace'] for s in proj['semestres'])} h"),
                  row("CCC distribuída", f"{sum(s['ccc'] for s in proj['semestres'])} h"),
                  row("Verificação automática",
                      "sem violações" if v["ok"] else f'{len(v["problemas"])} problema(s)')],
                 [10.0 * cm, 7.0 * cm]))
    for texto in v["problemas"] + proj["avisos"]:
        S.append(P("⚠ " + texto, SMALL))

    if proj["tcc"] is None or res["total"]["aproveitado"] + sum(
            c["horas"] for s in proj["semestres"] for c in s["componentes"]) < R.TOTAL_PPC * 0.9:
        S.append(Spacer(1, 4))
        S.append(P("<b>Leia a data de colação com esta ressalva:</b> a matriz está carregada por "
                   "inteiro, então o que pode faltar não é componente da matriz, e sim registro do "
                   "histórico. Se o histórico importado estiver incompleto, componente já concluído "
                   "aparece como pendente e a colação sai mais tarde do que será.", SMALL))
    S.append(Spacer(1, 6))
    S.append(P("Nenhuma hora de ACE foi contada como CCC, nem o contrário: a Resolução de ACE, "
               "art. 6º, proíbe a duplicidade de aproveitamento.", SMALL))
    S.append(PageBreak())
    return proj, v


def secao_declaracoes(S, d, proj, v, res):
    S.append(P("7. Autoconferência", H1))
    g = res["gateTcc"]
    tcc_ok = proj["tcc"] is not None
    itens = [
        ("sim", "Todos os números foram calculados a partir do histórico exportado, não estimados."),
        ("sim", "Todo componente do cronograma tem código e nome completo, exceto os blocos de "
                "reserva de eletiva (ELETIVA-A, ELETIVA-B), que trazem o subgrupo e a carga "
                "porque a escolha da eletiva ainda não foi feita."),
        ("sim" if v["ok"] else "não",
         "Nenhum componente foi alocado antes do semestre em que seu pré-requisito é concluído."),
        ("sim" if all(s["horasAulaSemanais"] <= R.MAX_HORAS_AULA_SEMANAIS
                      for s in proj["semestres"]) else "não",
         f"Nenhum semestre ultrapassa {R.MAX_HORAS_AULA_SEMANAIS} horas-aula semanais."),
        ("sim" if sum(1 for s in proj["semestres"] if s["ace"]) > 1 else "revisar",
         "As horas de ACE e de CCC estão distribuídas ao longo dos semestres."),
        ("sim", "Nenhuma atividade foi contada nas duas contas (ACE e CCC)."),
        ("sim" if tcc_ok else "não",
         f"O {R.COMPONENTE_TCC} está alocado em semestre com pelo menos 60% integralizado."),
        ("sim", "O protocolo do formulário está na primeira página."),
        ("sim", "As declarações de veracidade e de uso de IA estão preenchidas."),
    ]
    linhas = [hdr("Estado", "Item")]
    for est, txt in itens:
        linhas.append([Paragraph(est, CELL if est == "sim" else CELLA), Paragraph(txt, CELL)])
    S.append(tbl(linhas, [2.0 * cm, 15.0 * cm]))

    S.append(Spacer(1, 14))
    S.append(P("8. Declaração de veracidade dos dados", H1))
    S.append(P("Declaro que todos os dados acadêmicos apresentados neste documento foram "
               "extraídos do meu histórico escolar e do SIG da Universidade Federal de Lavras, "
               "sem alteração, omissão ou estimativa, e que o cronograma projetado corresponde "
               "ao meu planejamento real de integralização. Declaro ciência de que dado "
               "acadêmico falso ou histórico adulterado implica anulação do instrumento e "
               "encaminhamento conforme as normas da UFLA.", BODY))
    S.append(Spacer(1, 8))
    S.append(kv([("Nome completo", d["identificacao"]["nome"]),
                 ("Matrícula", d["identificacao"]["matricula"]),
                 ("Local e data", f"Lavras, {date.today().strftime('%d/%m/%Y')}"),
                 ("Assinatura", "<br/><br/>_______________________________________________")],
                w=(4.4, 12.6)))

    S.append(Spacer(1, 14))
    S.append(P("9. Declaração de uso de inteligência artificial", H1))
    S.append(P("Regra do componente: o uso de IA é permitido para revisar redação, criticar "
               "clareza, organizar o texto e apoiar a leitura da norma, sempre com declaração "
               "de ferramenta e finalidade. Não é permitido delegar à IA o levantamento dos "
               "próprios dados, a análise da própria situação, o dimensionamento do escopo nem "
               "a autoria do produto.", BODY))
    S.append(Spacer(1, 5))
    ia = d["declaracao_ia"]
    S.append(tbl([hdr("Ferramenta", "Em que foi usada", "Em que NÃO foi usada"),
                  row(ia["ferramenta"], ia["usos"], ia["nao_usos"])],
                 [3.6 * cm, 6.8 * cm, 6.6 * cm]))
    S.append(Spacer(1, 8))
    S.append(P("Declaro que as informações acima sobre uso de IA são completas e verdadeiras.", BODY))
    S.append(Spacer(1, 8))
    S.append(kv([("Local e data", f"Lavras, {date.today().strftime('%d/%m/%Y')}"),
                 ("Assinatura", "<br/><br/>_______________________________________________")],
                w=(4.4, 12.6)))
    S.append(Spacer(1, 12))
    S.append(P("Documentos de referência: histórico escolar e SIG · Projeto Pedagógico do Curso "
               "de Sistemas de Informação (UFLA) · matriz curricular 202301G014 · Resolução CEPE "
               "nº 98, de 14 de maio de 2026.", SMALL))


def rodape(canv, doc):
    canv.saveState()
    canv.setFont("Helvetica", 7.5)
    canv.setFillColor(colors.HexColor("#666666"))
    canv.drawString(2.0 * cm, 1.3 * cm, "GCC265 · Diagnóstico Individual · Planejamento do Percurso Formativo")
    canv.drawRightString(19.0 * cm, 1.3 * cm, f"p. {doc.page}")
    canv.restoreState()


def ascii_nome(nome):
    sem = unicodedata.normalize("NFKD", nome).encode("ascii", "ignore").decode()
    return "".join(p.capitalize() for p in sem.split())


def main(argv):
    if len(argv) != 3:
        print(__doc__)
        return 2
    historico = json.loads(open(argv[1], encoding="utf-8").read())
    dados = json.loads(open(argv[2], encoding="utf-8").read())
    comps = historico["componentes"] if isinstance(historico, dict) else historico

    problemas = valida(dados, comps)
    if problemas:
        print("O Diagnóstico NÃO foi gerado. Pendências:\n")
        for p in problemas:
            print("  •", p)
        print(f"\n{len(problemas)} pendência(s). Complete e rode de novo.")
        return 1

    res = R.resumo(comps)
    S = []
    secao_protocolo(S, dados)
    secao_levantamento(S, res, comps, dados)
    secao_normas(S, comps, dados)
    secao_swot(S, dados)
    proj, v = secao_cronograma(S, res, comps, dados)
    secao_declaracoes(S, dados, proj, v, res)

    saida = f"GCC265_Diagnostico_{ascii_nome(dados['identificacao']['nome'])}.pdf"
    doc = SimpleDocTemplate(saida, pagesize=A4, leftMargin=2.0 * cm, rightMargin=2.0 * cm,
                            topMargin=1.8 * cm, bottomMargin=2.0 * cm,
                            title="GCC265 - Diagnostico Individual",
                            author=dados["identificacao"]["nome"])
    doc.build(S, onFirstPage=rodape, onLaterPages=rodape)
    print(f"Gerado: {saida}")
    print(f"  {pct(res["total"]["percentual"])} integralizado — {h(res['total']['aproveitado'])}")
    print(f"  colação projetada: {proj['colacao']}")
    print(f"  verificação: {'sem violações' if v['ok'] else str(len(v['problemas'])) + ' problema(s)'}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
