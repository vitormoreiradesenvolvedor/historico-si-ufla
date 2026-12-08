import { EIXOS, EIXO_IDS, TOTAL_PPC, HORAS_GATE_TCC, SITUACOES } from './ppc.js';

function valida(c, i) {
  if (!c.codigo) throw new Error(`componente ${i}: código ausente`);
  if (!c.nome) throw new Error(`componente ${i} (${c.codigo}): nome ausente`);
  if (!EIXOS[c.eixo]) throw new Error(`componente ${c.codigo}: eixo inválido "${c.eixo}"`);
  if (!SITUACOES[c.situacao]) throw new Error(`componente ${c.codigo}: situação inválida "${c.situacao}"`);
  if (!(c.horas >= 0)) throw new Error(`componente ${c.codigo}: horas inválidas`);
}

export function resumo(componentes) {
  componentes.forEach(valida);

  const eixos = {};
  for (const id of EIXO_IDS) {
    eixos[id] = { ...EIXOS[id], id, concluido: 0, emCurso: 0 };
  }

  for (const c of componentes) {
    const e = eixos[c.eixo];
    if (SITUACOES[c.situacao].conclui) e.concluido += c.horas;
    else if (c.situacao === 'EC') e.emCurso += c.horas;
  }

  let concluido = 0, emCurso = 0;
  for (const e of Object.values(eixos)) {
    e.concluido = +e.concluido.toFixed(2);
    e.emCurso = +e.emCurso.toFixed(2);
    e.aCumprir = +Math.max(0, e.exigido - e.concluido).toFixed(2);
    e.excedente = +Math.max(0, e.concluido - e.exigido).toFixed(2);
    e.percentual = +(100 * Math.min(1, e.concluido / e.exigido)).toFixed(1);
    concluido += e.concluido;
    emCurso += e.emCurso;
  }

  concluido = +concluido.toFixed(2);
  emCurso = +emCurso.toFixed(2);

  // Horas excedentes num eixo não integralizam outro: o percentual do curso
  // usa o que foi efetivamente aproveitado em cada eixo.
  const aproveitado = +Object.values(eixos)
    .reduce((s, e) => s + Math.min(e.concluido, e.exigido), 0).toFixed(2);

  return {
    eixos,
    total: {
      exigido: TOTAL_PPC,
      concluido,
      aproveitado,
      emCurso,
      aCumprir: +Math.max(0, TOTAL_PPC - aproveitado).toFixed(2),
      percentual: +(100 * Math.min(1, aproveitado / TOTAL_PPC)).toFixed(2),
    },
    gateTcc: gateTcc(aproveitado),
  };
}

export function gateTcc(horasAproveitadas) {
  const faltam = +Math.max(0, HORAS_GATE_TCC - horasAproveitadas).toFixed(2);
  return {
    exigido: HORAS_GATE_TCC,
    atual: horasAproveitadas,
    faltam,
    liberado: faltam === 0,
  };
}
