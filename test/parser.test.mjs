import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLinha, parseHistorico, detectaSituacao, linhasDoTexto } from '../src/parser.js';

test('reconhece o código de componente da UFLA', () => {
  assert.equal(parseLinha('GCC178 Introdução aos Algoritmos 68 78 92% Aprovado').codigo, 'GCC178');
  assert.equal(parseLinha('TCC1448 Trabalho de Conclusão de Curso 340 Matriculado').codigo, 'TCC1448');
  assert.equal(parseLinha('linha sem código nenhum'), null);
});

test('extrai nome, carga horária, nota e frequência de uma linha completa', () => {
  const c = parseLinha('GCC178 Introdução aos Algoritmos 68 78 92% Aprovado');
  assert.equal(c.nome, 'Introdução aos Algoritmos');
  assert.equal(c.horas, 68);
  assert.equal(c.nota, 78);
  assert.equal(c.frequencia, 92);
  assert.equal(c.situacao, 'AP');
  assert.equal(c.confianca, 'alta');
});

test('distingue as três formas de reprovação', () => {
  assert.equal(detectaSituacao('Reprovado por Abandono'), 'RA');
  assert.equal(detectaSituacao('Reprovado por Frequência'), 'RF');
  assert.equal(detectaSituacao('Reprovado por Nota'), 'RN');
  assert.equal(detectaSituacao('Reprovado'), 'RN');
  assert.equal(detectaSituacao('Aprovado'), 'AP');
  assert.equal(detectaSituacao('Matriculado'), 'EC');
  assert.equal(detectaSituacao('Cancelado'), 'CC');
  assert.equal(detectaSituacao('texto qualquer'), null);
});

test('abandono não é confundido com reprovação por nota', () => {
  const c = parseLinha('GCC180 Redes de Computadores 68 61 48% Reprovado por Abandono');
  assert.equal(c.situacao, 'RA');
});

test('linha incompleta é marcada para revisão, não descartada', () => {
  const c = parseLinha('GCC181 Engenharia de Software');
  assert.equal(c.codigo, 'GCC181');
  assert.equal(c.confianca, 'baixa');
  assert.deepEqual(c.faltando.sort(), ['horas', 'situação']);
});

test('o eixo nunca vem do histórico: fica nulo para quem usa classificar', () => {
  assert.equal(parseLinha('GCC178 Introdução aos Algoritmos 68 78 92% Aprovado').eixo, null);
});

test('tentativas repetidas do mesmo componente são preservadas e contadas', () => {
  const r = parseHistorico([
    'GCC180 Estrutura de Dados 68 45 80% Reprovado por Nota',
    'GCC180 Estrutura de Dados 68 52 85% Reprovado por Nota',
    'GCC180 Estrutura de Dados 68 71 90% Aprovado',
    'GCC178 Introdução aos Algoritmos 68 78 92% Aprovado',
  ].join('\n'));

  assert.equal(r.componentes.length, 4);
  assert.deepEqual(r.repetidos, [{ codigo: 'GCC180', tentativas: 3 }]);
});

test('cabeçalho e rodapé do documento caem em ignoradas', () => {
  const r = parseHistorico([
    'UNIVERSIDADE FEDERAL DE LAVRAS',
    'Histórico Escolar',
    'GCC178 Introdução aos Algoritmos 68 78 92% Aprovado',
    'Coeficiente de Rendimento Acadêmico: 74',
  ].join('\n'));

  assert.equal(r.componentes.length, 1);
  assert.equal(r.ignoradas.length, 3);
});

test('o resumo separa o que precisa de revisão', () => {
  const r = parseHistorico([
    'GCC178 Introdução aos Algoritmos 68 78 92% Aprovado',
    'GCC181 Engenharia de Software',
  ].join('\n'));

  assert.equal(r.resumo.total, 2);
  assert.equal(r.resumo.alta, 1);
  assert.equal(r.resumo.revisar, 1);
});

test('normaliza espaços e descarta linhas vazias', () => {
  assert.deepEqual(
    linhasDoTexto('  GCC178    Algoritmos  \n\n\n   \n  GCC179 Discreta '),
    ['GCC178 Algoritmos', 'GCC179 Discreta'],
  );
});
