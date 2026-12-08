import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MATRIZ } from '../src/matriz.js';
import { EIXOS } from '../src/ppc.js';
import { resumo } from '../src/integralizacao.js';
import {
  porCodigo, obrigatoriosPendentes, deficitEletivas, reservaEletivas, pendentes,
} from '../src/pendencias.js';

const ap = (codigo) => ({ codigo, situacao: 'AP' });

test('a matriz carregada é a 202301G014 inteira', () => {
  assert.equal(MATRIZ.matriz, '202301G014');
  assert.equal(MATRIZ.componentes.length, 123);
  const obrig = MATRIZ.componentes.filter((c) => c.grupo === 'obrigatoria');
  assert.equal(obrig.length, 37);
  assert.equal(obrig.reduce((s, c) => s + c.horasAula, 0), MATRIZ.exigenciaHorasAula.obrigatorias);
});

test('histórico vazio deixa os 37 obrigatórios pendentes', () => {
  assert.equal(obrigatoriosPendentes([]).length, 37);
});

test('componente aprovado sai da lista de pendentes', () => {
  const sem = obrigatoriosPendentes([ap('GAC124')]);
  assert.equal(sem.length, 36);
  assert.ok(!sem.some((c) => c.codigo === 'GAC124'));
});

test('componente em curso também sai: já está na grade do semestre', () => {
  const sem = obrigatoriosPendentes([{ codigo: 'GCC265', situacao: 'EC' }]);
  assert.ok(!sem.some((c) => c.codigo === 'GCC265'));
});

test('reprovado continua pendente', () => {
  for (const s of ['RN', 'RF', 'RA']) {
    const lista = obrigatoriosPendentes([{ codigo: 'GAC124', situacao: s }]);
    assert.ok(lista.some((c) => c.codigo === 'GAC124'), `situação ${s}`);
  }
});

test('TCC1448 pertence ao eixo de TCC/Estágio, não aos obrigatórios', () => {
  assert.equal(porCodigo('TCC1448').eixo, 'tcc_estagio');
  assert.equal(porCodigo('TCC1448').horasAula, 340);
});

test('pré-requisito que não existe na matriz é descartado', () => {
  for (const c of obrigatoriosPendentes([])) {
    for (const p of c.prerequisitos) {
      assert.ok(porCodigo(p), `${c.codigo} aponta para ${p}, que não está na matriz`);
    }
  }
});

test('déficit de eletivas começa nos mínimos de cada subgrupo', () => {
  const d = deficitEletivas([]);
  assert.equal(d.faltaSubgrupoA, 136);
  assert.equal(d.faltaSubgrupoB, 204);
  assert.equal(d.faltaTotal, 340);
});

test('eletiva aprovada abate o subgrupo certo', () => {
  const d = deficitEletivas([ap('GCC164')]);          // Subgrupo A, 68 h-aula
  assert.equal(d.concluidoSubgrupoA, 68);
  assert.equal(d.faltaSubgrupoA, 68);
  assert.equal(d.faltaSubgrupoB, 204);
  assert.equal(d.faltaTotal, 272);
});

test('obrigatório aprovado não abate eletiva', () => {
  const d = deficitEletivas([ap('GAC124')]);
  assert.equal(d.concluidoSubgrupoA, 0);
  assert.equal(d.faltaTotal, 340);
});

test('a reserva de eletivas soma exatamente o déficit', () => {
  const d = deficitEletivas([]);
  const r = reservaEletivas([]);
  assert.equal(r.reduce((s, c) => s + c.horasAula, 0), d.faltaSubgrupoA + d.faltaSubgrupoB);
  assert.ok(r.every((c) => c.reserva === true && c.eixo === 'eletivos'));
});

test('a reserva identifica o subgrupo no nome, para não ser escolhida no escuro', () => {
  const r = reservaEletivas([]);
  assert.ok(r.some((c) => c.codigo.startsWith('ELETIVA-A') && /Subgrupo A/.test(c.nome)));
  assert.ok(r.some((c) => c.codigo.startsWith('ELETIVA-B') && /Subgrupo B/.test(c.nome)));
});

test('cumpridos os dois mínimos, não sobra reserva', () => {
  // 136 h-aula de A e 204 de B, somando os próprios componentes da matriz.
  const pega = (grupo, alvo) => {
    const out = [];
    let soma = 0;
    for (const c of MATRIZ.componentes.filter((x) => x.grupo === grupo)) {
      if (soma >= alvo) break;
      out.push(ap(c.codigo));
      soma += c.horasAula;
    }
    return out;
  };
  const h = [...pega('eletiva_a', 136), ...pega('eletiva_b', 204)];
  const d = deficitEletivas(h);
  assert.equal(d.faltaSubgrupoA, 0);
  assert.equal(d.faltaSubgrupoB, 0);
  assert.equal(d.faltaLivre, 0);
  assert.equal(reservaEletivas(h).length, 0);
});

test('pendentes de um histórico vazio cobrem o currículo inteiro em hora-aula', () => {
  const total = pendentes([]).reduce((s, c) => s + c.horasAula, 0);
  assert.equal(total, MATRIZ.exigenciaHorasAula.obrigatorias + MATRIZ.exigenciaHorasAula.eletivas);
});

test('hora-relógio é a hora-aula convertida por 50/60', () => {
  for (const c of MATRIZ.componentes) {
    assert.equal(c.horas, +(c.horasAula * 50 / 60).toFixed(2), c.codigo);
  }
});

test('TCC1448 pendente carrega as 340 h do eixo, não a conversão de hora-aula', () => {
  const tcc = obrigatoriosPendentes([]).find((c) => c.codigo === 'TCC1448');
  assert.equal(tcc.horas, EIXOS.tcc_estagio.exigido);
  assert.equal(tcc.horasAula, 340);
});

test('a reserva de eletivas fecha o eixo de eletivos do PPC em hora-relógio', () => {
  const r = reservaEletivas([]);
  const soma = +r.reduce((s, c) => s + c.horas, 0).toFixed(2);
  assert.equal(soma, EIXOS.eletivos.exigido);
});

test('aprovar tudo que a matriz oferece fecha os cinco eixos em 100%', () => {
  const todos = [
    ...pendentes([]).map((c) => ({ ...c, situacao: 'AP' })),
    { codigo: 'ACE-TOTAL', nome: 'Extensão', eixo: 'ace', horas: EIXOS.ace.exigido, situacao: 'AP' },
    { codigo: 'CCC-TOTAL', nome: 'Complementares', eixo: 'ccc', horas: EIXOS.ccc.exigido, situacao: 'AP' },
  ];
  const r = resumo(todos);
  for (const [id, e] of Object.entries(r.eixos)) {
    assert.equal(e.aCumprir, 0, `eixo ${id} ficou com ${e.aCumprir} h a cumprir`);
  }
  assert.equal(r.total.percentual, 100);
});
