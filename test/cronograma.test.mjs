import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projeta, verifica, proximoSemestre, sequenciaSemestres, distribui } from '../src/cronograma.js';
import { HORAS_GATE_TCC } from '../src/ppc.js';

const comp = (codigo, horasSemanais, horas = 68, prerequisitos = []) =>
  ({ codigo, nome: 'Componente ' + codigo, eixo: 'obrigatorios', horas,
     horasAulaSemanais: horasSemanais, prerequisitos });

test('o rótulo do semestre avança corretamente pelo ano', () => {
  assert.equal(proximoSemestre('2027/1'), '2027/2');
  assert.equal(proximoSemestre('2027/2'), '2028/1');
  assert.deepEqual(sequenciaSemestres('2026/2', 4), ['2026/2', '2027/1', '2027/2', '2028/1']);
});

test('a distribuição de horas não perde sobra no arredondamento', () => {
  assert.deepEqual(distribui(310, 5), [62, 62, 62, 62, 62]);
  assert.deepEqual(distribui(84, 5), [17, 17, 17, 17, 16]);
  assert.equal(distribui(84, 5).reduce((a, b) => a + b), 84);
  assert.deepEqual(distribui(0, 3), [0, 0, 0]);
  assert.deepEqual(distribui(10, 0), []);
});

test('nenhum semestre ultrapassa o teto de 32 horas-aula semanais', () => {
  const p = projeta({
    pendentes: [comp('A', 16), comp('B', 16), comp('C', 16), comp('D', 16), comp('E', 8)],
    semestreInicial: '2027/1',
  });
  assert.ok(p.semestres.every((s) => s.horasAulaSemanais <= 32));
  assert.equal(verifica(p).ok, true);
});

test('componente não é alocado antes do semestre do seu pré-requisito', () => {
  const p = projeta({
    pendentes: [
      comp('GCC300', 8, 68, ['GCC200']),
      comp('GCC200', 8, 68, ['GCC100']),
      comp('GCC100', 8),
    ],
    semestreInicial: '2027/1',
  });
  const quando = (cod) => p.semestres.findIndex((s) => s.componentes.some((c) => c.codigo === cod));
  assert.ok(quando('GCC100') < quando('GCC200'));
  assert.ok(quando('GCC200') < quando('GCC300'));
  assert.equal(verifica(p).ok, true);
});

test('o TCC1448 não entra antes de 60% do curso integralizado', () => {
  const p = projeta({
    pendentes: [comp('TCC1448', 8, 340), comp('GCC100', 8), comp('GCC101', 8)],
    horasConcluidas: 0,
    semestreInicial: '2027/1',
  });
  // Sem horas suficientes, o TCC fica para o fim ou não é alocado.
  if (p.tcc) {
    const idx = p.semestres.findIndex((s) => s.rotulo === p.tcc.semestre);
    const antes = idx > 0 ? p.semestres[idx - 1].horasAoFim : 0;
    assert.ok(antes >= HORAS_GATE_TCC, `TCC alocado com apenas ${antes} h`);
  }
});

test('com 60% já integralizado o TCC1448 é alocado de imediato', () => {
  const p = projeta({
    pendentes: [comp('TCC1448', 8, 340)],
    horasConcluidas: 1850,
    semestreInicial: '2029/1',
  });
  assert.equal(p.tcc.semestre, '2029/1');
  assert.equal(verifica(p).ok, true);
});

test('ACE e CCC se distribuem ao longo dos semestres, em contas separadas', () => {
  const p = projeta({
    pendentes: [comp('A', 8), comp('B', 8), comp('C', 8), comp('D', 8), comp('E', 8)],
    semestreInicial: '2027/1',
    aceRestante: 310,
    cccRestante: 84,
    maxHorasSemanais: 8, // força um componente por semestre
  });
  assert.equal(p.semestres.length, 5);
  assert.equal(p.semestres.reduce((s, x) => s + x.ace, 0), 310);
  assert.equal(p.semestres.reduce((s, x) => s + x.ccc, 0), 84);
  // Nenhuma hora foi contada nas duas contas.
  assert.ok(p.semestres.every((s) => s.ace > 0 && s.ccc > 0));
});

test('componente maior que o teto semanal é recusado com aviso, não alocado', () => {
  const p = projeta({ pendentes: [comp('GIGANTE', 40)], semestreInicial: '2027/1' });
  assert.equal(p.semestres.length, 0);
  assert.match(p.avisos[0], /GIGANTE exige 40 h-aula semanais/);
});

test('pré-requisito circular trava a projeção com aviso, sem laço infinito', () => {
  const p = projeta({
    pendentes: [comp('A', 8, 68, ['B']), comp('B', 8, 68, ['A'])],
    semestreInicial: '2027/1',
  });
  assert.equal(p.semestres.length, 0);
  assert.match(p.avisos.join(' '), /Nenhum componente coube/);
  assert.equal(p.naoAlocados.length, 2);
});

test('a verificação acusa pré-requisito no mesmo semestre', () => {
  const projecao = {
    semestres: [{
      rotulo: '2027/1',
      componentes: [comp('GCC100', 8), comp('GCC200', 8, 68, ['GCC100'])],
      horasAulaSemanais: 16, horasAoFim: 136,
    }],
    tcc: null,
  };
  const v = verifica(projecao);
  assert.equal(v.ok, false);
  assert.match(v.problemas[0], /mesmo semestre do pré-requisito GCC100/);
});

test('a verificação acusa semestre acima do teto e componente sem nome', () => {
  const v = verifica({
    semestres: [{
      rotulo: '2027/1',
      componentes: [{ codigo: 'X', nome: '', horas: 68, prerequisitos: [] }],
      horasAulaSemanais: 36, horasAoFim: 68,
    }],
    tcc: null,
  });
  assert.equal(v.ok, false);
  assert.match(v.problemas.join(' '), /excedem o teto de 32/);
  assert.match(v.problemas.join(' '), /sem nome completo/);
});

test('a verificação acusa TCC alocado abaixo do gate de 60%', () => {
  const v = verifica({
    semestres: [
      { rotulo: '2027/1', componentes: [comp('GCC100', 8)], horasAulaSemanais: 8, horasAoFim: 68 },
      { rotulo: '2027/2', componentes: [comp('TCC1448', 8, 340)], horasAulaSemanais: 8, horasAoFim: 408 },
    ],
    tcc: { semestre: '2027/2', percentualAoFim: 13.6 },
  });
  assert.equal(v.ok, false);
  assert.match(v.problemas.join(' '), /abaixo das 1800\.4 h exigidas/);
});

test('a verificação usa as horas já integralizadas como linha de base do primeiro semestre', () => {
  // Mesmo cenário do teste anterior, mas sem nenhum semestre projetado antes:
  // as 1850 h concluídas é que liberam o TCC, não um acumulado de zero.
  const v = verifica({
    horasConcluidas: 1850,
    semestres: [{ rotulo: '2029/1', componentes: [comp('TCC1448', 8, 340)],
                  horasAulaSemanais: 8, horasAoFim: 2190 }],
    tcc: { semestre: '2029/1', percentualAoFim: 73 },
  });
  assert.equal(v.ok, true);
});

test('a verificação distingue pré-requisito ausente de pré-requisito no mesmo semestre', () => {
  const ausente = verifica({
    horasConcluidas: 0,
    semestres: [{ rotulo: '2027/1', componentes: [comp('GCC200', 8, 68, ['GCC100'])],
                  horasAulaSemanais: 8, horasAoFim: 68 }],
    tcc: null,
  });
  assert.match(ausente.problemas.join(' '), /sem o pré-requisito GCC100 concluído antes/);
});

test('a projeção se estende para não concentrar ACE num semestre só', () => {
  // Dois componentes pendentes cabem num semestre, mas 310 h de ACE não.
  const p = projeta({
    pendentes: [comp('A', 4, 68), comp('B', 2, 34)],
    semestreInicial: '2027/1',
    aceRestante: 310,
    cccRestante: 84,
  });
  assert.ok(p.semestres.length >= 5, `projetou só ${p.semestres.length} semestre(s)`);
  assert.ok(p.semestres.every((s) => s.ace <= 62), 'algum semestre passou do ritmo de 62 h de ACE');
  assert.equal(p.semestres.reduce((s, x) => s + x.ace, 0), 310);
  assert.equal(p.semestres.reduce((s, x) => s + x.ccc, 0), 84);
  // Os rótulos continuam em sequência, sem buraco.
  assert.deepEqual(p.semestres.map((s) => s.rotulo).slice(0, 5),
    ['2027/1', '2027/2', '2028/1', '2028/2', '2029/1']);
});

test('sem ACE nem CCC pendentes a projeção não ganha semestres vazios', () => {
  const p = projeta({
    pendentes: [comp('A', 4, 68)],
    semestreInicial: '2027/1',
    aceRestante: 0,
    cccRestante: 0,
  });
  assert.equal(p.semestres.length, 1);
});
