// Emite o resultado do motor JS sobre as fixtures, para comparação com o port Python.
import { readFileSync } from 'node:fs';
import { resumo } from '../src/integralizacao.js';
import { art171, recuperacao, perdaPrioridade } from '../src/regras.js';
import { projeta, verifica } from '../src/cronograma.js';
import { obrigatoriosPendentes, deficitEletivas, reservaEletivas } from '../src/pendencias.js';

const f = JSON.parse(readFileSync(new URL('./fixtures_paridade.json', import.meta.url)));
const p = projeta({ pendentes: f.pendentes, horasConcluidas: f.projecao.horasConcluidas,
  semestreInicial: f.projecao.semestreInicial, aceRestante: f.projecao.aceRestante,
  cccRestante: f.projecao.cccRestante });

console.log(JSON.stringify({
  resumo: resumo(f.componentes),
  art171: art171(f.componentes, f.periodos),
  recuperacao: f.componentes.map((c) => [c.codigo, c.nota, recuperacao(c).map((x) => x.artigo)]),
  perdaPrioridade: perdaPrioridade(f.componentes),
  projecao: {
    colacao: p.colacao, tcc: p.tcc, avisos: p.avisos,
    semestres: p.semestres.map((s) => [s.rotulo, s.componentes.map((c) => c.codigo),
                                       s.horasAulaSemanais, s.ace, s.ccc, s.horasAoFim, s.percentualAoFim]),
  },
  verifica: verifica(p),
  pendencias: {
    obrigatorios: obrigatoriosPendentes(f.componentes),
    deficit: deficitEletivas(f.componentes),
    reserva: reservaEletivas(f.componentes),
  },
}, null, 1));
