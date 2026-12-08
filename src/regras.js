// Resolução CEPE nº 98, de 14 de maio de 2026 — Regulamento dos Cursos de
// Graduação da UFLA. Verificações sobre o histórico do estudante.

import { SITUACOES, MAX_HORAS_AULA_SEMANAIS } from './ppc.js';

const REPROVACOES = ['RN', 'RF', 'RA'];

// Art. 116, § 3º — rendimento insuficiente no período é condição dupla:
// CRA do período < 60 E número de reprovações >= número de aprovações.
export function rendimentoInsuficiente(periodo) {
  return periodo.cra < 60 && periodo.reprovacoes >= periodo.aprovacoes;
}

export function tentativasPorComponente(componentes) {
  const mapa = new Map();
  for (const c of componentes) {
    if (!REPROVACOES.includes(c.situacao)) continue;
    const atual = mapa.get(c.codigo) ?? { codigo: c.codigo, nome: c.nome, total: 0, abandonos: 0 };
    atual.total += 1;
    if (c.situacao === 'RA') atual.abandonos += 1;
    mapa.set(c.codigo, atual);
  }
  return [...mapa.values()];
}

// Art. 171 — hipóteses de desempenho acadêmico insuficiente. Os contadores de
// reprovação por componente sobem e nunca zeram.
export function art171(componentes, periodos = []) {
  const porComponente = tentativasPorComponente(componentes);
  const periodosInsuficientes = periodos.filter(rendimentoInsuficiente);
  const comTres = porComponente.filter((c) => c.total >= 3);
  const comQuatroEAbandono = porComponente.filter((c) => c.total >= 4 && c.abandonos >= 1);
  const abandonos = componentes.filter((c) => c.situacao === 'RA').length;

  const hipoteses = [
    {
      id: 'I',
      criterio: 'rendimento insuficiente em 4 períodos letivos, consecutivos ou não',
      atual: periodosInsuficientes.length,
      limite: 4,
      detalhe: periodosInsuficientes.map((p) => p.rotulo),
    },
    {
      id: 'II',
      criterio: '3 reprovações em um mesmo componente, em 2 ou mais componentes',
      atual: comTres.length,
      limite: 2,
      detalhe: comTres.map((c) => `${c.codigo} (${c.total})`),
    },
    {
      id: 'III',
      criterio: '4 reprovações em um componente, ao menos uma por abandono',
      atual: comQuatroEAbandono.length,
      limite: 1,
      detalhe: comQuatroEAbandono.map((c) => `${c.codigo} (${c.total}, ${c.abandonos} RA)`),
    },
    {
      id: 'IV',
      criterio: 'pelo menos 5 reprovações por abandono',
      atual: abandonos,
      limite: 5,
      detalhe: [],
    },
  ];

  for (const h of hipoteses) {
    h.enquadrado = h.atual >= h.limite;
    h.faltaPara = Math.max(0, h.limite - h.atual);
    // Histórico sem nenhuma ocorrência não está "a um passo" de nada: só alerta
    // quem já pontuou na hipótese e está a uma ocorrência do limite.
    h.proximo = !h.enquadrado && h.atual > 0 && h.faltaPara === 1;
  }

  return {
    hipoteses,
    enquadrado: hipoteses.some((h) => h.enquadrado),
    // Art. 172: o desligamento se dá por processo administrativo da PROGRAD.
    automatico: false,
  };
}

// Art. 121 — ausência em >= 50% das aulas reprova por abandono, e a perda de
// prioridade de matrícula no componente não prescreve (parágrafo único).
export function perdaPrioridade(componentes) {
  const mapa = new Map();
  for (const c of componentes.filter((x) => x.situacao === 'RA')) {
    mapa.set(c.codigo, (mapa.get(c.codigo) ?? 0) + 1);
  }
  return [...mapa].map(([codigo, abandonos]) => ({ codigo, abandonos, prescreve: false }));
}

// Arts. 128 a 131 — a recuperação tem quatro portas, com faixas de entrada
// distintas. Exige nota e frequência registradas no histórico.
export function recuperacao(componente) {
  const { nota, frequencia, situacao } = componente;
  if (!REPROVACOES.includes(situacao)) return [];
  if (nota == null || frequencia == null) return [];

  const faixa40a59 = nota >= 40 && nota <= 59;
  const faixa50a59 = nota >= 50 && nota <= 59;
  const freqOk = frequencia >= 75;

  const portas = [
    { estrategia: 'Avaliação adicional', artigo: 129, elegivel: faixa40a59 && freqOk },
    { estrategia: 'Avaliação suplementar', artigo: 130, elegivel: faixa40a59 && freqOk },
    { estrategia: 'Vaga especial', artigo: 128, elegivel: faixa50a59 && situacao !== 'RF' },
    { estrategia: 'Turma-E', artigo: 131, elegivel: faixa40a59 && freqOk },
  ];

  // Art. 129, § 5º: quem é aprovado na recuperação registra 60, não a nota real.
  return portas.filter((p) => p.elegivel).map((p) => ({ ...p, notaRegistrada: 60 }));
}

// Art. 55 — teto de horas-aula semanais por semestre.
export function cargaSemanal(componentes) {
  const total = componentes.reduce((s, c) => s + (c.horasAulaSemanais ?? 0), 0);
  return {
    total,
    limite: MAX_HORAS_AULA_SEMANAIS,
    excede: total > MAX_HORAS_AULA_SEMANAIS,
    folga: MAX_HORAS_AULA_SEMANAIS - total,
  };
}

export function contagem(componentes) {
  const por = {};
  for (const s of Object.keys(SITUACOES)) por[s] = 0;
  for (const c of componentes) por[c.situacao] += 1;
  return por;
}
