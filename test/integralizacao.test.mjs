import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumo, gateTcc } from '../src/integralizacao.js';
import { TOTAL_PPC, HORAS_GATE_TCC, SOMA_EIXOS, DIVERGENCIA_ARREDONDAMENTO } from '../src/ppc.js';

const c = (codigo, nome, eixo, horas, situacao, extra = {}) =>
  ({ codigo, nome, eixo, horas, situacao, ...extra });

test('o gate do TCC é 60% do total do PPC', () => {
  assert.equal(TOTAL_PPC, 3000.67);
  assert.equal(HORAS_GATE_TCC, 1800.4);
});

test('a soma dos eixos divergindo do total é explicitada, não escondida', () => {
  assert.equal(SOMA_EIXOS, 3001);
  assert.equal(DIVERGENCIA_ARREDONDAMENTO, 0.33);
});

test('só componente aprovado integraliza', () => {
  const r = resumo([
    c('GCC178', 'Estrutura de Dados', 'obrigatorios', 68, 'AP'),
    c('GCC179', 'Banco de Dados', 'obrigatorios', 68, 'RN'),
    c('GCC180', 'Redes', 'obrigatorios', 68, 'RA'),
    c('GCC181', 'Engenharia de Software', 'obrigatorios', 68, 'CC'),
  ]);
  assert.equal(r.eixos.obrigatorios.concluido, 68);
  assert.equal(r.total.aproveitado, 68);
});

test('componente em curso não conta como concluído', () => {
  const r = resumo([
    c('GCC265', 'Mentoria Acadêmica I', 'obrigatorios', 34, 'EC'),
    c('GCC178', 'Estrutura de Dados', 'obrigatorios', 68, 'AP'),
  ]);
  assert.equal(r.eixos.obrigatorios.concluido, 68);
  assert.equal(r.eixos.obrigatorios.emCurso, 34);
});

test('hora excedente num eixo não integraliza outro eixo', () => {
  const r = resumo([
    c('X1', 'Extensão em excesso', 'ace', 400, 'AP'),
  ]);
  assert.equal(r.eixos.ace.concluido, 400);
  assert.equal(r.eixos.ace.excedente, 90);
  assert.equal(r.eixos.ace.aCumprir, 0);
  // 400 h lançadas, mas só 310 aproveitadas.
  assert.equal(r.total.aproveitado, 310);
  assert.equal(r.total.concluido, 400);
});

test('curso integralizado fecha em 100% e libera o TCC', () => {
  const r = resumo([
    c('A', 'Obrigatórios', 'obrigatorios', 1983, 'AP'),
    c('B', 'Eletivos', 'eletivos', 284, 'AP'),
    c('C', 'ACE', 'ace', 310, 'AP'),
    c('D', 'TCC', 'tcc_estagio', 340, 'AP'),
    c('E', 'CCC', 'ccc', 84, 'AP'),
  ]);
  assert.equal(r.total.percentual, 100);
  assert.equal(r.gateTcc.liberado, true);
});

test('o gate do TCC fecha exatamente em 1800,40 h', () => {
  assert.equal(gateTcc(1800.39).liberado, false);
  assert.equal(gateTcc(1800.39).faltam, 0.01);
  assert.equal(gateTcc(1800.4).liberado, true);
  assert.equal(gateTcc(1900).faltam, 0);
});

test('componente sem código ou sem nome é rejeitado', () => {
  assert.throws(() => resumo([c('', 'Sem código', 'obrigatorios', 68, 'AP')]), /código ausente/);
  assert.throws(() => resumo([c('GCC1', '', 'obrigatorios', 68, 'AP')]), /nome ausente/);
});

test('eixo e situação fora do PPC são rejeitados', () => {
  assert.throws(() => resumo([c('GCC1', 'X', 'inventado', 68, 'AP')]), /eixo inválido/);
  assert.throws(() => resumo([c('GCC1', 'X', 'obrigatorios', 68, 'ZZ')]), /situação inválida/);
});
