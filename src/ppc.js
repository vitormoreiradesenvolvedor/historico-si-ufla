// Projeto Pedagógico do Curso de Sistemas de Informação (Bacharelado) — UFLA
// Matriz curricular 202301G014.

export const TOTAL_PPC = 3000.67;

export const EIXOS = {
  obrigatorios: { rotulo: 'Componentes obrigatórios', exigido: 1983 },
  eletivos:     { rotulo: 'Componentes eletivos',     exigido: 284 },
  ace:          { rotulo: 'ACE — extensão',           exigido: 310 },
  tcc_estagio:  { rotulo: 'TCC / Estágio',            exigido: 340 },
  ccc:          { rotulo: 'CCC — complementares',     exigido: 84 },
};

// Os valores por eixo aparecem arredondados no PPC: somam 3001 h, contra as
// 3000,67 h do total declarado. O total é a referência para percentuais.
export const SOMA_EIXOS = Object.values(EIXOS).reduce((s, e) => s + e.exigido, 0);
export const DIVERGENCIA_ARREDONDAMENTO = +(SOMA_EIXOS - TOTAL_PPC).toFixed(2);

// TCC liberado aos 60% do curso.
export const FRACAO_GATE_TCC = 0.60;
export const HORAS_GATE_TCC = +(TOTAL_PPC * FRACAO_GATE_TCC).toFixed(2);
export const COMPONENTE_TCC = 'TCC1448';

export const SEMESTRES_PADRAO = 8;
export const SEMESTRES_MAXIMO = 14;

// Art. 55 da Resolução CEPE nº 98/2026: na ausência de previsão no PPC,
// o máximo é de 32 horas-aula semanais.
export const MAX_HORAS_AULA_SEMANAIS = 32;

// Mínimo de horas-aula em Administração e Humanas dentro dos eletivos.
export const MIN_ELETIVAS_ADM_HUMANAS = 204;

// Ritmo de referência do PPC para os cinco semestres finais: 310 h de ACE e
// 84 h de CCC divididas por cinco. Serve de teto por semestre na projeção,
// para que as horas não se concentrem num semestre só.
export const ACE_POR_SEMESTRE = Math.ceil(EIXOS.ace.exigido / 5);
export const CCC_POR_SEMESTRE = Math.ceil(EIXOS.ccc.exigido / 5);

export const SITUACOES = {
  AP: { rotulo: 'Aprovado',                   conclui: true,  reprova: false },
  EC: { rotulo: 'Em curso',                   conclui: false, reprova: false },
  RN: { rotulo: 'Reprovado por nota',         conclui: false, reprova: true  },
  RF: { rotulo: 'Reprovado por frequência',   conclui: false, reprova: true  },
  RA: { rotulo: 'Reprovado por abandono',     conclui: false, reprova: true  },
  CC: { rotulo: 'Trancamento parcial',        conclui: false, reprova: false },
};

export const EIXO_IDS = Object.keys(EIXOS);
