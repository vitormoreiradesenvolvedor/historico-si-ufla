import { MATRIZ } from './matriz.js';
import { EIXOS, SITUACOES } from './ppc.js';

const POR_CODIGO = new Map(MATRIZ.componentes.map((c) => [c.codigo, c]));

export function porCodigo(codigo) {
  return POR_CODIGO.get(codigo) ?? null;
}

function concluidos(historico) {
  const s = new Set();
  for (const c of historico) {
    if (SITUACOES[c.situacao]?.conclui) s.add(c.codigo);
  }
  return s;
}

function lancados(historico) {
  // Em curso também não é pendência: já está na grade do semestre corrente.
  const s = new Set();
  for (const c of historico) {
    if (SITUACOES[c.situacao]?.conclui || c.situacao === 'EC') s.add(c.codigo);
  }
  return s;
}

// O Currículo Pleno publica carga em hora-aula; a tabela de eixos do PPC publica
// o TCC/Estágio na mesma hora-aula (340) e os demais eixos em hora-relógio. Quem
// manda sobre quanto um eixo exige é o PPC; a matriz manda sobre qual componente
// é e quanto ele vale. Sem este ajuste, aprovar a matriz inteira pararia em
// 94,33% do eixo de TCC/Estágio e o curso nunca fecharia 100%.
function horasNoEixo(c) {
  if (c.codigo === 'TCC1448') return EIXOS.tcc_estagio.exigido;
  return c.horas;
}

// Obrigatórios da matriz que o histórico não concluiu nem está cursando.
export function obrigatoriosPendentes(historico) {
  const vistos = lancados(historico);
  return MATRIZ.componentes
    .filter((c) => c.grupo === 'obrigatoria' && !vistos.has(c.codigo))
    .map((c) => ({
      codigo: c.codigo,
      nome: c.nome,
      eixo: c.eixo,
      horas: horasNoEixo(c),
      horasAula: c.horasAula,
      horasAulaSemanais: c.horasAulaSemanais,
      prerequisitos: c.prerequisitos.filter((p) => POR_CODIGO.has(p)),
    }));
}

// Eletivas têm exigência por subgrupo, não por componente: a matriz oferece 86
// eletivas para 340 h-aula. Qual cursar é escolha do estudante, então aqui só se
// mede o déficit de cada subgrupo contra o que o histórico já aproveitou.
function horasRelogioEletivas(historico) {
  let total = 0;
  for (const c of historico) {
    if (!SITUACOES[c.situacao]?.conclui) continue;
    const m = POR_CODIGO.get(c.codigo);
    if (m && (m.grupo === 'eletiva_a' || m.grupo === 'eletiva_b')) total += m.horas;
  }
  return +total.toFixed(2);
}

export function deficitEletivas(historico) {
  const feito = { a: 0, b: 0 };
  for (const c of historico) {
    if (!SITUACOES[c.situacao]?.conclui) continue;
    const m = POR_CODIGO.get(c.codigo);
    if (!m) continue;
    if (m.grupo === 'eletiva_a') feito.a += m.horasAula;
    else if (m.grupo === 'eletiva_b') feito.b += m.horasAula;
  }
  const exig = MATRIZ.exigenciaHorasAula;
  const faltaA = Math.max(0, exig.eletivasSubgrupoA - feito.a);
  const faltaB = Math.max(0, exig.eletivasSubgrupoB - feito.b);
  // O total de 340 h-aula pode exigir mais do que a soma dos dois mínimos (136+204).
  const faltaTotal = Math.max(0, exig.eletivas - feito.a - feito.b);
  const livre = Math.max(0, faltaTotal - faltaA - faltaB);
  return {
    concluidoSubgrupoA: feito.a,
    concluidoSubgrupoB: feito.b,
    faltaSubgrupoA: faltaA,
    faltaSubgrupoB: faltaB,
    faltaLivre: livre,
    faltaTotal,
  };
}

// Blocos de reserva para o cronograma: mantêm as horas no eixo de eletivos sem
// fingir saber qual eletiva será cursada.
const ROTULOS = {
  'ELETIVA-A': 'Subgrupo A (Computação)',
  'ELETIVA-B': 'Subgrupo B (Adm., Economia e Humanas)',
  ELETIVA: 'qualquer subgrupo',
};

export function reservaEletivas(historico, horasPorBloco = 68) {
  const d = deficitEletivas(historico);
  const blocos = [];
  // A reserva precisa fechar o eixo de eletivos do PPC (284 h), não a soma
  // convertida dos mínimos de subgrupo (283,33 h): a diferença de 0,67 h é o
  // arredondamento já registrado em ppc.js e não deve virar pendência eterna.
  let relogioRestante = Math.max(0, EIXOS.eletivos.exigido - horasRelogioEletivas(historico));
  const empurra = (rotulo, falta) => {
    let i = 1;
    while (falta > 0) {
      const horasAula = Math.min(horasPorBloco, falta);
      const horasRelogio = +(horasAula * 50 / 60).toFixed(2);
      blocos.push({
        codigo: `${rotulo}-${i}`,
        nome: `Eletiva a escolher — ${ROTULOS[rotulo]}`,
        eixo: 'eletivos',
        horas: horasRelogio,
        horasAula,
        horasAulaSemanais: Math.round(horasAula / 17),
        prerequisitos: [],
        reserva: true,
      });
      relogioRestante = +(relogioRestante - horasRelogio).toFixed(2);
      falta -= horasAula;
      i += 1;
    }
  };
  empurra('ELETIVA-A', d.faltaSubgrupoA);
  empurra('ELETIVA-B', d.faltaSubgrupoB);
  empurra('ELETIVA', d.faltaLivre);
  // Sobra de arredondamento entra no último bloco, para o eixo fechar exato.
  if (blocos.length && relogioRestante > 0) {
    const ultimo = blocos[blocos.length - 1];
    ultimo.horas = +(ultimo.horas + relogioRestante).toFixed(2);
  }
  return blocos;
}

// Lista fechada para o cronograma: obrigatórios pendentes + reserva de eletivas.
export function pendentes(historico) {
  return [...obrigatoriosPendentes(historico), ...reservaEletivas(historico)];
}
