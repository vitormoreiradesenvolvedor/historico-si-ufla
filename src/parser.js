// Extração de componentes a partir do texto do histórico escolar da UFLA.
//
// O layout do histórico não é um formato publicado e muda entre versões do
// SIG. O parser extrai CANDIDATOS e marca a confiança de cada linha; quem usa
// confere antes de importar. Dado acadêmico extraído automaticamente e aceito
// sem revisão é exatamente o que o Diagnóstico proíbe.

import { SITUACOES } from './ppc.js';

// Código de componente da UFLA: três letras e três ou quatro dígitos.
const CODIGO = /\b([A-Z]{3}\d{3,4})\b/;

const SITUACAO_POR_TEXTO = [
  [/reprovad\w*\s+por\s+abandono|\bRA\b/i, 'RA'],
  [/reprovad\w*\s+por\s+frequ[eê]ncia|\bRF\b/i, 'RF'],
  [/reprovad\w*\s+por\s+nota|reprovad\w*/i, 'RN'],
  [/cancelad\w*|trancad\w*|\bCC\b/i, 'CC'],
  [/matriculad\w*|em\s+curso|cursando|\bEC\b/i, 'EC'],
  [/aprovad\w*|\bAP\b/i, 'AP'],
];

export function detectaSituacao(texto) {
  for (const [re, sit] of SITUACAO_POR_TEXTO) {
    if (re.test(texto)) return sit;
  }
  return null;
}

function numeros(texto) {
  return [...texto.matchAll(/\d+(?:[.,]\d+)?/g)]
    .map((m) => Number(m[0].replace(',', '.')));
}

export function linhasDoTexto(texto) {
  return texto
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

// Separa os números da linha em carga horária, nota e frequência.
// Heurística: frequência vem acompanhada de % ou é inteiro de 0 a 100 na
// última posição; nota é 0 a 100; carga horária é múltiplo de 17 ou o maior
// valor plausível restante.
function classificaNumeros(linha) {
  const comPercento = [...linha.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)]
    .map((m) => Number(m[1].replace(',', '.')));
  const todos = numeros(linha.replace(/\b[A-Z]{3}\d{3,4}\b/, ''));

  let frequencia = comPercento.length ? comPercento[comPercento.length - 1] : null;
  const restantes = todos.filter((n) => n !== frequencia);

  const horas = restantes.find((n) => n > 0 && n <= 500 && Number.isInteger(n) && n % 17 === 0)
    ?? restantes.find((n) => n >= 15 && n <= 500 && Number.isInteger(n))
    ?? null;

  const sobra = restantes.filter((n) => n !== horas);
  const nota = sobra.find((n) => n >= 0 && n <= 100) ?? null;

  if (frequencia == null) {
    const cand = sobra.filter((n) => n !== nota).find((n) => n >= 0 && n <= 100);
    if (cand != null) frequencia = cand;
  }

  return { horas, nota, frequencia };
}

export function parseLinha(linha) {
  const m = linha.match(CODIGO);
  if (!m) return null;

  const codigo = m[1];
  const depois = linha.slice(m.index + codigo.length);
  // O nome vai do fim do código até o primeiro número ou separador.
  const nome = (depois.match(/^[\s\-–|]*([^0-9|]+?)(?=\s{2,}|\s*[|]|\s*\d|$)/)?.[1] ?? '')
    .replace(/\s+/g, ' ')
    .trim();

  const situacao = detectaSituacao(linha);
  const { horas, nota, frequencia } = classificaNumeros(linha);

  const faltando = [];
  if (!nome) faltando.push('nome');
  if (horas == null) faltando.push('horas');
  if (!situacao) faltando.push('situação');

  return {
    codigo,
    nome,
    horas,
    nota,
    frequencia,
    situacao,
    eixo: null, // o eixo não está no histórico: quem usa classifica
    confianca: faltando.length === 0 ? 'alta' : faltando.length === 1 ? 'media' : 'baixa',
    faltando,
    origem: linha,
  };
}

export function parseHistorico(texto) {
  const linhas = linhasDoTexto(texto);
  const candidatos = [];
  const ignoradas = [];

  for (const linha of linhas) {
    const c = parseLinha(linha);
    if (c) candidatos.push(c);
    else ignoradas.push(linha);
  }

  // O mesmo componente pode aparecer várias vezes no histórico, uma por
  // tentativa. Isso é informação, não duplicata: o art. 171 conta tentativas.
  const porCodigo = new Map();
  for (const c of candidatos) {
    porCodigo.set(c.codigo, (porCodigo.get(c.codigo) ?? 0) + 1);
  }

  return {
    componentes: candidatos,
    ignoradas,
    repetidos: [...porCodigo].filter(([, n]) => n > 1).map(([codigo, n]) => ({ codigo, tentativas: n })),
    resumo: {
      total: candidatos.length,
      alta: candidatos.filter((c) => c.confianca === 'alta').length,
      media: candidatos.filter((c) => c.confianca === 'media').length,
      baixa: candidatos.filter((c) => c.confianca === 'baixa').length,
      revisar: candidatos.filter((c) => c.confianca !== 'alta').length,
    },
  };
}

export function prontoParaImportar(c) {
  return Boolean(c.codigo && c.nome && c.eixo && SITUACOES[c.situacao] && c.horas >= 0);
}
