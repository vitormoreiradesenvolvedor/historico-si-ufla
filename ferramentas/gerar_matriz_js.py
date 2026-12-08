#!/usr/bin/env python3
"""Gera src/matriz.js a partir de ferramentas/matriz_202301G014.json.

O JSON é a fonte única: o port Python o lê direto e o motor JavaScript lê o
módulo gerado aqui. Rodar depois de qualquer alteração no JSON, senão os dois
lados divergem e test_paridade.py acusa.
"""

import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)

CABECALHO = """// Matriz curricular 202301G014 como dado, gerada de ferramentas/matriz_202301G014.json
// pelo script ferramentas/gerar_matriz_js.py. Não editar à mão.
//
// A matriz publica carga horária em hora-aula de 50 min; `horas` é a conversão para
// hora-relógio (x 50/60), que é a unidade do total de 2.634 h do Currículo Pleno.
// A tabela da Aula 02 mistura as duas unidades, e é daí que vem a divergência de
// arredondamento já registrada em ppc.js.

"""


def main():
    origem = os.path.join(AQUI, "matriz_202301G014.json")
    destino = os.path.join(RAIZ, "src", "matriz.js")
    with open(origem, encoding="utf-8") as fh:
        dados = json.load(fh)
    corpo = json.dumps(dados, ensure_ascii=False, indent=2)
    with open(destino, "w", encoding="utf-8") as fh:
        fh.write(CABECALHO + "export const MATRIZ = " + corpo + ";\n")
    print(f"{destino}: {len(dados['componentes'])} componentes")


if __name__ == "__main__":
    main()
