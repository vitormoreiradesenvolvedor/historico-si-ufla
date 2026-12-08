import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  art171, rendimentoInsuficiente, recuperacao, cargaSemanal,
  tentativasPorComponente, perdaPrioridade,
} from '../src/regras.js';

const r = (codigo, situacao, extra = {}) =>
  ({ codigo, nome: 'Componente ' + codigo, eixo: 'obrigatorios', horas: 68, situacao, ...extra });

test('art. 116 § 3º — rendimento insuficiente exige as duas condições', () => {
  assert.equal(rendimentoInsuficiente({ cra: 56, reprovacoes: 3, aprovacoes: 2 }), true);
  // CRA baixo, mas aprovou mais do que reprovou.
  assert.equal(rendimentoInsuficiente({ cra: 56, reprovacoes: 1, aprovacoes: 4 }), false);
  // Reprovou mais do que aprovou, mas CRA do período suficiente.
  assert.equal(rendimentoInsuficiente({ cra: 72, reprovacoes: 3, aprovacoes: 2 }), false);
});

test('contador de reprovação por componente acumula e separa abandono', () => {
  const t = tentativasPorComponente([
    r('GCC178', 'RN'), r('GCC178', 'RN'), r('GCC178', 'RA'),
    r('MAT101', 'RF'),
    r('GCC179', 'AP'),
  ]);
  const ed = t.find((x) => x.codigo === 'GCC178');
  assert.equal(ed.total, 3);
  assert.equal(ed.abandonos, 1);
  assert.equal(t.find((x) => x.codigo === 'MAT101').total, 1);
  assert.equal(t.find((x) => x.codigo === 'GCC179'), undefined);
});

test('art. 171 II — o caso do Ian está enquadrado', () => {
  const componentes = [
    r('GCC178', 'RN'), r('GCC178', 'RN'), r('GCC178', 'RN'),
    r('MAT102', 'RN'), r('MAT102', 'RN'), r('MAT102', 'RN'),
    r('GCC180', 'RA'), r('GCC181', 'RA'),
  ];
  const periodos = [
    { rotulo: '2024/1', cra: 56, reprovacoes: 3, aprovacoes: 2 },
    { rotulo: '2024/2', cra: 52, reprovacoes: 3, aprovacoes: 1 },
    { rotulo: '2025/1', cra: 58, reprovacoes: 2, aprovacoes: 2 },
    { rotulo: '2025/2', cra: 74, reprovacoes: 0, aprovacoes: 5 },
  ];
  const res = art171(componentes, periodos);
  const h = Object.fromEntries(res.hipoteses.map((x) => [x.id, x]));

  assert.equal(h.I.atual, 3);
  assert.equal(h.I.enquadrado, false);
  assert.equal(h.I.faltaPara, 1);

  assert.equal(h.II.atual, 2);
  assert.equal(h.II.enquadrado, true);

  assert.equal(h.III.enquadrado, false);

  assert.equal(h.IV.atual, 2);
  assert.equal(h.IV.enquadrado, false);

  assert.equal(res.enquadrado, true);
  // Art. 172 — depende de processo administrativo da PROGRAD.
  assert.equal(res.automatico, false);
});

test('art. 121 — a perda de prioridade por abandono não prescreve', () => {
  const p = perdaPrioridade([r('GCC180', 'RA'), r('GCC180', 'RA'), r('GCC181', 'RN')]);
  assert.deepEqual(p, [{ codigo: 'GCC180', abandonos: 2, prescreve: false }]);
});

test('recuperação — os quatro colegas da Aula 03', () => {
  const nomes = (c) => recuperacao(c).map((x) => x.estrategia).sort();

  // Caio 52 / 80%: alcança as quatro portas.
  assert.deepEqual(
    nomes(r('X', 'RN', { nota: 52, frequencia: 80 })),
    ['Avaliação adicional', 'Avaliação suplementar', 'Turma-E', 'Vaga especial'],
  );

  // Duda 44 / 78%: fora da vaga especial, nota abaixo de 50.
  assert.deepEqual(
    nomes(r('X', 'RN', { nota: 44, frequencia: 78 })),
    ['Avaliação adicional', 'Avaliação suplementar', 'Turma-E'],
  );

  // Enzo 38 / 90%: frequência exemplar não compensa nota abaixo de 40.
  assert.deepEqual(nomes(r('X', 'RN', { nota: 38, frequencia: 90 })), []);

  // Fê 58 / 60%: reprovou por frequência.
  assert.deepEqual(nomes(r('X', 'RF', { nota: 58, frequencia: 60 })), []);
});

test('quem passa na recuperação registra 60, não a nota real', () => {
  const portas = recuperacao(r('X', 'RN', { nota: 59, frequencia: 95 }));
  assert.ok(portas.length > 0);
  assert.ok(portas.every((p) => p.notaRegistrada === 60));
});

test('art. 55 — teto de 32 horas-aula semanais', () => {
  const c = (h) => ({ codigo: 'X', nome: 'X', horasAulaSemanais: h });
  assert.equal(cargaSemanal([c(8), c(8), c(8), c(8)]).excede, false);
  assert.equal(cargaSemanal([c(8), c(8), c(8), c(8)]).folga, 0);
  assert.equal(cargaSemanal([c(8), c(8), c(8), c(8), c(4)]).excede, true);
  assert.equal(cargaSemanal([c(8), c(8), c(8), c(8), c(4)]).folga, -4);
});

test('histórico limpo não é sinalizado como "a um passo" de nenhuma hipótese', () => {
  const res = art171([r('GCC178', 'AP'), r('GCC179', 'AP')], []);
  assert.ok(res.hipoteses.every((h) => h.proximo === false));
  assert.equal(res.enquadrado, false);
});

test('a hipótese III só alerta quem já tem ocorrência no contador', () => {
  // Três reprovações, uma por abandono: a uma de fechar a hipótese III.
  const comps = [r('GCC178', 'RN'), r('GCC178', 'RN'), r('GCC178', 'RA')];
  const h3 = art171(comps, []).hipoteses.find((h) => h.id === 'III');
  assert.equal(h3.enquadrado, false);
  assert.equal(h3.proximo, false); // 0 componentes com 4+, ainda não pontuou na III

  const h2 = art171(comps, []).hipoteses.find((h) => h.id === 'II');
  assert.equal(h2.atual, 1);
  assert.equal(h2.proximo, true); // 1 de 2 componentes com 3 reprovações
});
