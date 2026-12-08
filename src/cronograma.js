// Projeção do percurso até a colação de grau.
//
// Aloca os componentes pendentes em semestres respeitando, nesta ordem:
// pré-requisito concluído em semestre anterior, teto de horas-aula semanais
// do art. 55, e o gate de 60% do curso para o TCC1448.

import { MAX_HORAS_AULA_SEMANAIS, HORAS_GATE_TCC, COMPONENTE_TCC,
         TOTAL_PPC, EIXOS, ACE_POR_SEMESTRE, CCC_POR_SEMESTRE } from './ppc.js';

export function proximoSemestre(rotulo) {
  const [ano, periodo] = rotulo.split('/').map(Number);
  return periodo === 1 ? `${ano}/2` : `${ano + 1}/1`;
}

export function sequenciaSemestres(inicial, quantidade) {
  const out = [];
  let s = inicial;
  for (let i = 0; i < quantidade; i++) {
    out.push(s);
    s = proximoSemestre(s);
  }
  return out;
}

// Distribui um total de horas entre N semestres, sem fração perdida no
// arredondamento: a sobra cai nos primeiros semestres.
export function distribui(total, semestres) {
  if (semestres <= 0 || total <= 0) return new Array(Math.max(0, semestres)).fill(0);
  const base = Math.floor(total / semestres);
  const sobra = total - base * semestres;
  return Array.from({ length: semestres }, (_, i) => base + (i < sobra ? 1 : 0));
}

function horasSemanais(c) {
  // Na ausência do dado, estima pela carga horária: 17 h-aula por crédito
  // semanal ao longo de um semestre de 17 semanas.
  return c.horasAulaSemanais ?? Math.max(1, Math.round(c.horas / 17));
}

/**
 * @param {object} entrada
 * @param {Array}  entrada.pendentes      componentes a cursar
 * @param {number} entrada.horasConcluidas horas já aproveitadas
 * @param {string} entrada.semestreInicial rótulo "aaaa/n"
 * @param {number} entrada.aceRestante     horas de ACE a cumprir
 * @param {number} entrada.cccRestante     horas de CCC a cumprir
 * @param {number} entrada.maxSemestres    teto de semestres a projetar
 */
export function projeta({
  pendentes = [],
  horasConcluidas = 0,
  semestreInicial = '2027/1',
  aceRestante = 0,
  cccRestante = 0,
  maxSemestres = 12,
  maxHorasSemanais = MAX_HORAS_AULA_SEMANAIS,
} = {}) {
  const fila = pendentes.map((c) => ({ ...c, horasSemanais: horasSemanais(c) }));
  const concluidosEm = new Map(); // código -> índice do semestre
  const semestres = [];
  const avisos = [];

  for (const c of fila) {
    if (c.horasSemanais > maxHorasSemanais) {
      avisos.push(`${c.codigo} exige ${c.horasSemanais} h-aula semanais e não cabe no teto de ${maxHorasSemanais}.`);
    }
  }

  let acumulado = horasConcluidas;
  let restantes = fila.filter((c) => c.horasSemanais <= maxHorasSemanais);
  let rotulo = semestreInicial;

  while (restantes.length && semestres.length < maxSemestres) {
    const i = semestres.length;
    const alocados = [];
    let carga = 0;

    const disponiveis = restantes.filter((c) =>
      (c.prerequisitos ?? []).every((p) => concluidosEm.has(p) && concluidosEm.get(p) < i));

    for (const c of disponiveis) {
      if (carga + c.horasSemanais > maxHorasSemanais) continue;
      // O TCC só entra em semestre no qual o gate de 60% já estará atingido.
      if (c.codigo === COMPONENTE_TCC && acumulado < HORAS_GATE_TCC) continue;
      alocados.push(c);
      carga += c.horasSemanais;
    }

    if (!alocados.length) {
      const travados = disponiveis.length ? disponiveis : restantes;
      avisos.push(
        `Nenhum componente coube em ${rotulo}. Pendentes travados: `
        + travados.slice(0, 4).map((c) => c.codigo).join(', ')
        + (travados.length > 4 ? ` e mais ${travados.length - 4}` : '')
        + '.');
      break;
    }

    for (const c of alocados) concluidosEm.set(c.codigo, i);
    const codigos = new Set(alocados.map((c) => c.codigo));
    restantes = restantes.filter((c) => !codigos.has(c.codigo));

    acumulado += alocados.reduce((s, c) => s + c.horas, 0);

    semestres.push({
      rotulo,
      componentes: alocados,
      horasAulaSemanais: carga,
      folga: maxHorasSemanais - carga,
      ace: 0,
      ccc: 0,
      horasAoFim: 0,
      percentualAoFim: 0,
    });

    rotulo = proximoSemestre(rotulo);
  }

  if (restantes.length) {
    avisos.push(`${restantes.length} componente(s) não couberam em ${maxSemestres} semestres.`);
  }

  // ACE e CCC se distribuem ao longo dos semestres, em contas separadas: a
  // Resolução de ACE, art. 6º, proíbe duplo aproveitamento. Concentrar 310 h
  // de extensão num semestre é inviável na prática e contraria o próprio
  // enunciado, então a projeção se estende até caber no ritmo de referência.
  const minPorAce = Math.ceil(aceRestante / ACE_POR_SEMESTRE);
  const minPorCcc = Math.ceil(cccRestante / CCC_POR_SEMESTRE);
  const alvoSemestres = Math.min(maxSemestres,
    Math.max(semestres.length, minPorAce, minPorCcc));

  while (semestres.length < alvoSemestres) {
    semestres.push({
      rotulo, componentes: [], horasAulaSemanais: 0, folga: maxHorasSemanais,
      ace: 0, ccc: 0, horasAoFim: 0, percentualAoFim: 0,
    });
    rotulo = proximoSemestre(rotulo);
  }

  const ace = distribui(aceRestante, semestres.length);
  const ccc = distribui(cccRestante, semestres.length);

  let corrente = horasConcluidas;
  semestres.forEach((s, i) => {
    s.ace = ace[i] ?? 0;
    s.ccc = ccc[i] ?? 0;
    corrente += s.componentes.reduce((acc, c) => acc + c.horas, 0) + s.ace + s.ccc;
    s.horasAoFim = +corrente.toFixed(2);
    s.percentualAoFim = +(100 * Math.min(1, corrente / TOTAL_PPC)).toFixed(2);
  });

  const tcc = semestres.find((s) => s.componentes.some((c) => c.codigo === COMPONENTE_TCC));

  return {
    semestres,
    avisos,
    naoAlocados: restantes,
    horasConcluidas,
    colacao: semestres.at(-1)?.rotulo ?? null,
    tcc: tcc ? { semestre: tcc.rotulo, percentualAoFim: tcc.percentualAoFim } : null,
  };
}

// Confere a projeção contra as travas do enunciado do Diagnóstico.
export function verifica(projecao, maxHorasSemanais = MAX_HORAS_AULA_SEMANAIS) {
  const problemas = [];
  const vistos = new Map();

  projecao.semestres.forEach((s, i) => {
    if (s.horasAulaSemanais > maxHorasSemanais) {
      problemas.push(`${s.rotulo}: ${s.horasAulaSemanais} h-aula semanais excedem o teto de ${maxHorasSemanais} (art. 55).`);
    }
    const nesteSemestre = new Set(s.componentes.map((c) => c.codigo));
    for (const c of s.componentes) {
      if (!c.codigo) problemas.push(`${s.rotulo}: componente sem código.`);
      if (!c.nome) problemas.push(`${s.rotulo}: ${c.codigo} sem nome completo.`);
      for (const p of c.prerequisitos ?? []) {
        if (nesteSemestre.has(p)) {
          problemas.push(`${s.rotulo}: ${c.codigo} está no mesmo semestre do pré-requisito ${p}.`);
        } else if (!vistos.has(p)) {
          problemas.push(`${s.rotulo}: ${c.codigo} alocado sem o pré-requisito ${p} concluído antes.`);
        }
      }
    }
    for (const c of s.componentes) vistos.set(c.codigo, i);
  });

  const tcc = projecao.tcc;
  if (tcc) {
    const idx = projecao.semestres.findIndex((s) => s.rotulo === tcc.semestre);
    // Antes do primeiro semestre projetado, a linha de base é o que o
    // estudante já integralizou — não zero.
    const acumuladoAntes = idx > 0
      ? projecao.semestres[idx - 1].horasAoFim
      : (projecao.horasConcluidas ?? 0);
    if (acumuladoAntes < HORAS_GATE_TCC) {
      problemas.push(
        `${COMPONENTE_TCC} alocado em ${tcc.semestre}, com ${acumuladoAntes} h integralizadas `
        + `— abaixo das ${HORAS_GATE_TCC} h exigidas (60% do curso).`);
    }
  }

  return { ok: problemas.length === 0, problemas };
}

export const EIXOS_ROTULO = Object.fromEntries(
  Object.entries(EIXOS).map(([k, v]) => [k, v.rotulo]));
