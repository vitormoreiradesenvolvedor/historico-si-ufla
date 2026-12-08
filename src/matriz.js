// Matriz curricular 202301G014 como dado, gerada de ferramentas/matriz_202301G014.json
// pelo script ferramentas/gerar_matriz_js.py. Não editar à mão.
//
// A matriz publica carga horária em hora-aula de 50 min; `horas` é a conversão para
// hora-relógio (x 50/60), que é a unidade do total de 2.634 h do Currículo Pleno.
// A tabela da Aula 02 mistura as duas unidades, e é daí que vem a divergência de
// arredondamento já registrada em ppc.js.

export const MATRIZ = {
  "matriz": "202301G014",
  "curso": "G014 - Sistemas de Informação (Bacharelado)",
  "baseCurricular": "2023/01",
  "fonte": "Currículo Pleno emitido pela PROGRAD/UFLA (matriz_curricular_202301-g014.pdf)",
  "exigenciaHorasAula": {
    "obrigatorias": 2720,
    "eletivas": 340,
    "eletivasSubgrupoA": 136,
    "eletivasSubgrupoB": 204,
    "ace_acc": 7,
    "totalGeral": 3067
  },
  "exigenciaHorasRelogio": {
    "obrigatorias": 2266.67,
    "eletivas": 283.33,
    "eletivasSubgrupoA": 113.33,
    "eletivasSubgrupoB": 170.0,
    "ace_acc": 84,
    "totalGeral": 2634
  },
  "componentes": [
    {
      "codigo": "GAC105",
      "nome": "Programação Paralela e Concorrente",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC116"
      ]
    },
    {
      "codigo": "GAC106",
      "nome": "Práticas de Programação Orientada a Objetos",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC125"
      ]
    },
    {
      "codigo": "GAC111",
      "nome": "Técnicas de Programação Aplicada à Engenharia",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 6,
      "horasAula": 102,
      "horas": 85.0,
      "horasAulaSemanais": 6,
      "freqMinima": null,
      "prerequisitos": [
        "GAC124"
      ]
    },
    {
      "codigo": "GAC115",
      "nome": "Estudos Avançados em Tecnologias Educacionais",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC220"
      ]
    },
    {
      "codigo": "GAC126",
      "nome": "Programação Aplicada com Suporte de IA",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC124"
      ]
    },
    {
      "codigo": "GAC127",
      "nome": "Mineração de Dados",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC175"
      ]
    },
    {
      "codigo": "GCC108",
      "nome": "Teoria da Computação",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC122"
      ]
    },
    {
      "codigo": "GCC122",
      "nome": "Linguagens Formais e Autômatos",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC108"
      ]
    },
    {
      "codigo": "GCC132",
      "nome": "Modelagem e Implementação de Software",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC140",
      "nome": "Inteligência de Negócios",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC263"
      ]
    },
    {
      "codigo": "GCC141",
      "nome": "Administração de Serviços de Redes de Computadores",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125"
      ]
    },
    {
      "codigo": "GCC144",
      "nome": "Desenvolvimento de Aplicativos para Dispositivos Móveis",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125",
        "GCC188",
        "GCC263"
      ]
    },
    {
      "codigo": "GCC147",
      "nome": "Estudos Avançados em Engenharia de Software",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC148",
      "nome": "Gestão do Conhecimento Tecnologia e Inovação",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC220"
      ]
    },
    {
      "codigo": "GCC158",
      "nome": "Redes de Sensores Sem Fio",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125"
      ]
    },
    {
      "codigo": "GCC164",
      "nome": "Software Livre e Empreendedorismo Cooperativo",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC180",
      "nome": "Computação em Nuvem",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC116",
        "GCC125"
      ]
    },
    {
      "codigo": "GCC189",
      "nome": "Informática na Educação",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC190",
      "nome": "Projet e Inst de Infra-estruturas de Redes de Computadores",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125"
      ]
    },
    {
      "codigo": "GCC204",
      "nome": "Recuperação da Informação",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC108"
      ]
    },
    {
      "codigo": "GCC213",
      "nome": "Estudos Avançados em Mineração Web e Aplicações",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC223",
      "nome": "Acessibilidade em Sistemas Computacionais",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC219"
      ]
    },
    {
      "codigo": "GCC225",
      "nome": "Gestão do Conhecimento no Setor Público",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC226",
      "nome": "Inovação Aberta",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC227",
      "nome": "Manutenção e Evolução de Software",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC240",
      "nome": "Governo Eletrônico",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC174"
      ]
    },
    {
      "codigo": "GCC252",
      "nome": "Arquitetura de Software",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC255",
      "nome": "Teste de Software",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC259",
      "nome": "Desenvolvimento de Software Livre",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC268",
      "nome": "Introdução a Deep Learning",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GES107",
        "GMM135"
      ]
    },
    {
      "codigo": "GCC269",
      "nome": "Fundamentos de Sistemas Multimídia",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125"
      ]
    },
    {
      "codigo": "GCC270",
      "nome": "Devops na Prática",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC271",
      "nome": "Internet das Coisas: Fundamentos e Aplicações",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125"
      ]
    },
    {
      "codigo": "GCC272",
      "nome": "Aplicações de Processamento Digital de Áudio Profissional",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC273",
      "nome": "Big-data: Processamento de Dados Massivos",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC116",
        "GCC125",
        "GCC175"
      ]
    },
    {
      "codigo": "GCC274",
      "nome": "Aplicações de Redes Neurais Artificiais",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC108",
        "GES107",
        "GMM135"
      ]
    },
    {
      "codigo": "GCC275",
      "nome": "Engenharia de Software Assistida por IA",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GMM102",
      "nome": "Geometria Analítica e Álgebra Linear",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GMM104",
      "nome": "Cálculo I",
      "periodo": "Indefinido",
      "grupo": "eletiva_a",
      "eixo": "eletivos",
      "creditos": 6,
      "horasAula": 102,
      "horas": 85.0,
      "horasAulaSemanais": 6,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE114",
      "nome": "Métodos Quantitativos",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE115",
      "nome": "Gestão de Custos",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE120",
      "nome": "Marketing",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE121",
      "nome": "Administração de Recursos Humanos II",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 3,
      "horasAula": 51,
      "horas": 42.5,
      "horasAulaSemanais": 3,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE128",
      "nome": "Sistemas de Informações Gerenciais",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE140",
      "nome": "Pesquisa Operacional",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE142",
      "nome": "Planejamento Empresarial",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": [
        "GAE325"
      ]
    },
    {
      "codigo": "GAE155",
      "nome": "Consultoria Empresarial",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE156",
      "nome": "Mudança e Inovação Organizacional",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE168",
      "nome": "Empreendedorismo",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE207",
      "nome": "Sistema de Informação para o Setor Público",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE225",
      "nome": "Gestão e Desenvolvimento de Pessoas no Setor Público",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE237",
      "nome": "Estratégias Empresariais na Era Digital",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE287",
      "nome": "Inovação e Competitividade",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE324",
      "nome": "Comportamento Humano nas Organizações",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE349",
      "nome": "Marketing Digital",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP101",
      "nome": "Contabilidade Geral",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP103",
      "nome": "Mercado de Capitais",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP105",
      "nome": "Redes de Cooperação",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP106",
      "nome": "Macroeconomia",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP108",
      "nome": "Teoria das Finanças Públicas",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP110",
      "nome": "Relações Internacionais",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP115",
      "nome": "Economia Brasileira Contemporânea",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP121",
      "nome": "Licitação, Contrato e Convênios",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP122",
      "nome": "Governança na Administração Pública",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP130",
      "nome": "Estratégia no Setor Público",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP133",
      "nome": "Sociologia das Organizações do Trabalho",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP142",
      "nome": "Métodos Quantitativos Aplicados à Gestão Pública",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP148",
      "nome": "Ação Coletiva",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAP154",
      "nome": "Marketing Público",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCH102",
      "nome": "Introdução à Filosofia",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCH104",
      "nome": "Sociologia",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCH110",
      "nome": "Psicologia",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCH268",
      "nome": "Ética",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 5,
      "horasAula": 85,
      "horas": 70.83,
      "horasAulaSemanais": 5,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCH272",
      "nome": "Lógica: História e Fundamentos",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 5,
      "horasAula": 85,
      "horas": 70.83,
      "horasAulaSemanais": 5,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GDE124",
      "nome": "Língua Brasileira de Sinais (libras)",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GDE165",
      "nome": "História e Culturas Afro-Brasileiras e Indígenas",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GDI166",
      "nome": "Legislação e Direito Ambiental",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GDI169",
      "nome": "Direito Administrativo",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GDI201",
      "nome": "Direito Internacional dos Direitos Humanos",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GDI256",
      "nome": "Desenvolvimento Sustentável",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GEL102",
      "nome": "Leitura e Produção de Textos I",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GEL178",
      "nome": "Habilidades em Língua Inglesa I",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GEL179",
      "nome": "Habilidades em Língua Inglesa II",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GEL231",
      "nome": "Língua Inglesa em Contexto Acadêmico para Proficiência QCE A2",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GNU191",
      "nome": "Saúde e cuidados na primeira infância",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GNU192",
      "nome": "Saúde e cuidados da mulher no pós parto",
      "periodo": "Indefinido",
      "grupo": "eletiva_b",
      "eixo": "eletivos",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAC108",
      "nome": "Estruturas de Dados",
      "periodo": "3º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 6,
      "horasAula": 102,
      "horas": 85.0,
      "horasAulaSemanais": 6,
      "freqMinima": null,
      "prerequisitos": [
        "GAC125"
      ]
    },
    {
      "codigo": "GAC116",
      "nome": "Programação WEB",
      "periodo": "6º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC125",
        "GCC188"
      ]
    },
    {
      "codigo": "GAC124",
      "nome": "Introdução aos Algoritmos",
      "periodo": "1º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 6,
      "horasAula": 102,
      "horas": 85.0,
      "horasAulaSemanais": 6,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAC125",
      "nome": "Introdução à Programação Orientada a Objetos",
      "periodo": "2º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC124"
      ]
    },
    {
      "codigo": "GAE108",
      "nome": "Teoria Econômica",
      "periodo": "3º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE117",
      "nome": "Administração Estratégica",
      "periodo": "2º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAE325",
      "nome": "Administração aplicada a Sistemas de Informação",
      "periodo": "1º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GAT136",
      "nome": "Introdução aos Sistemas Digitais",
      "periodo": "1º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC116",
      "nome": "Sistemas Operacionais",
      "periodo": "4º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC194"
      ]
    },
    {
      "codigo": "GCC125",
      "nome": "Redes de Computadores",
      "periodo": "4º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC194"
      ]
    },
    {
      "codigo": "GCC128",
      "nome": "Inteligência Artificial",
      "periodo": "6º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC108"
      ]
    },
    {
      "codigo": "GCC129",
      "nome": "Sistemas Distribuídos",
      "periodo": "5º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC116"
      ]
    },
    {
      "codigo": "GCC135",
      "nome": "Gerência de Projetos de Software",
      "periodo": "6º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC137",
      "nome": "Empreendedorismo em Sistemas de Informação",
      "periodo": "5º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC174"
      ]
    },
    {
      "codigo": "GCC174",
      "nome": "Sistemas de Informação",
      "periodo": "2º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC175",
      "nome": "Sistemas Gerenciadores de Banco de Dados",
      "periodo": "5º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC108",
        "GCC263"
      ]
    },
    {
      "codigo": "GCC176",
      "nome": "Gestão de Tecnologia da Informação",
      "periodo": "4º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAE117",
        "GCC174"
      ]
    },
    {
      "codigo": "GCC188",
      "nome": "Engenharia de Software",
      "periodo": "4º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC263"
      ]
    },
    {
      "codigo": "GCC194",
      "nome": "Arquitetura de Computadores",
      "periodo": "3º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC124",
        "GAT136"
      ]
    },
    {
      "codigo": "GCC219",
      "nome": "Interação Humano-Computador",
      "periodo": "4º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC220",
      "nome": "Metodologia de Pesquisa",
      "periodo": "7º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": "50",
      "prerequisitos": []
    },
    {
      "codigo": "GCC222",
      "nome": "Ética, Computador e Sociedade",
      "periodo": "8º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": "40",
      "prerequisitos": []
    },
    {
      "codigo": "GCC241",
      "nome": "Introdução a Computação",
      "periodo": "1º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC242",
      "nome": "Segurança, Auditoria e Avaliação de Sistemas de Informação",
      "periodo": "5º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC243",
      "nome": "Qualidade de Software",
      "periodo": "7º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC244",
      "nome": "Processos de Software",
      "periodo": "6º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GCC253",
      "nome": "Complexidade e Projetos de Algoritmos",
      "periodo": "6º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC262",
        "GMM126",
        "GMM135"
      ]
    },
    {
      "codigo": "GCC262",
      "nome": "Grafos e suas Aplicações",
      "periodo": "5º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GAC108"
      ]
    },
    {
      "codigo": "GCC263",
      "nome": "Introdução a Sistemas de Banco de Dados",
      "periodo": "3º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC265",
      "nome": "Mentoria Acadêmica I",
      "periodo": "3º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GCC266",
      "nome": "Mentoria Acadêmica II",
      "periodo": "7º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": "40",
      "prerequisitos": []
    },
    {
      "codigo": "GCC267",
      "nome": "Projeto Integrador I",
      "periodo": "7º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GCC188"
      ]
    },
    {
      "codigo": "GES107",
      "nome": "Estatística Aplicada",
      "periodo": "2º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": [
        "GMM126"
      ]
    },
    {
      "codigo": "GGA133",
      "nome": "Organizações, Sistemas e Métodos",
      "periodo": "3º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 2,
      "horasAula": 34,
      "horas": 28.33,
      "horasAulaSemanais": 2,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GMM126",
      "nome": "Funções Elementares",
      "periodo": "1º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "GMM135",
      "nome": "Matemática Discreta",
      "periodo": "2º",
      "grupo": "obrigatoria",
      "eixo": "obrigatorios",
      "creditos": 4,
      "horasAula": 68,
      "horas": 56.67,
      "horasAulaSemanais": 4,
      "freqMinima": null,
      "prerequisitos": []
    },
    {
      "codigo": "TCC1448",
      "nome": "Estágio Supervisionado/TCC",
      "periodo": "8º",
      "grupo": "obrigatoria",
      "eixo": "tcc_estagio",
      "creditos": 0,
      "horasAula": 340,
      "horas": 283.33,
      "horasAulaSemanais": 0,
      "freqMinima": "60",
      "prerequisitos": []
    }
  ]
};
