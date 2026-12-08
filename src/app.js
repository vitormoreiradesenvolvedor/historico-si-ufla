import { EIXOS, EIXO_IDS, SITUACOES, HORAS_GATE_TCC, COMPONENTE_TCC,
         SEMESTRES_MAXIMO, DIVERGENCIA_ARREDONDAMENTO } from './ppc.js';
import { resumo } from './integralizacao.js';
import { art171, recuperacao, perdaPrioridade, contagem } from './regras.js';

const CHAVE = 'historico-si-ufla/v1';
const $ = (s) => document.querySelector(s);
const el = (tag, props = {}, kids = []) => {
  const n = Object.assign(document.createElement(tag), props);
  for (const k of [].concat(kids)) n.append(k);
  return n;
};
const h = (n) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' h';

let componentes = carregar();

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(componentes));
  } catch {
    // Modo privado ou armazenamento bloqueado: segue sem persistir.
  }
}

for (const id of EIXO_IDS) {
  $('#eixo').append(el('option', { value: id, textContent: EIXOS[id].rotulo }));
}
for (const [id, s] of Object.entries(SITUACOES)) {
  $('#situacao').append(el('option', { value: id, textContent: `${id} — ${s.rotulo}` }));
}

$('#form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(ev.target));
  componentes.push({
    codigo: d.codigo.trim().toUpperCase(),
    nome: d.nome.trim(),
    eixo: d.eixo,
    horas: Number(d.horas),
    situacao: d.situacao,
    nota: d.nota === '' ? null : Number(d.nota),
    frequencia: d.frequencia === '' ? null : Number(d.frequencia),
  });
  ev.target.reset();
  ev.target.horas.value = 68;
  ev.target.codigo.focus();
  render();
});

$('#limpar').addEventListener('click', () => {
  if (componentes.length && !confirm('Remover todos os componentes lançados?')) return;
  componentes = [];
  render();
});

$('#exportar').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ versao: 1, componentes }, null, 2)],
                        { type: 'application/json' });
  const a = el('a', { href: URL.createObjectURL(blob), download: 'historico-si.json' });
  a.click();
  URL.revokeObjectURL(a.href);
});

$('#importar').addEventListener('click', () => $('#arquivo').click());
$('#arquivo').addEventListener('change', async (ev) => {
  const f = ev.target.files[0];
  if (!f) return;
  try {
    const dados = JSON.parse(await f.text());
    const lista = Array.isArray(dados) ? dados : dados.componentes;
    if (!Array.isArray(lista)) throw new Error('formato inesperado');
    componentes = lista;
    render();
  } catch (e) {
    alert('Não foi possível ler o arquivo: ' + e.message);
  }
  ev.target.value = '';
});

const EXEMPLO = [
  { codigo: 'GCC178', nome: 'Introdução aos Algoritmos', eixo: 'obrigatorios', horas: 68, situacao: 'AP', nota: 78, frequencia: 92 },
  { codigo: 'GCC179', nome: 'Matemática Discreta', eixo: 'obrigatorios', horas: 68, situacao: 'AP', nota: 65, frequencia: 88 },
  { codigo: 'GCC180', nome: 'Estrutura de Dados', eixo: 'obrigatorios', horas: 68, situacao: 'RN', nota: 52, frequencia: 80 },
  { codigo: 'GCC265', nome: 'Mentoria Acadêmica I', eixo: 'obrigatorios', horas: 34, situacao: 'EC', nota: null, frequencia: 100 },
  { codigo: 'GAE101', nome: 'Projeto de Extensão em Software Livre', eixo: 'ace', horas: 62, situacao: 'AP', nota: null, frequencia: null },
  { codigo: 'GCC900', nome: 'Monitoria em Introdução aos Algoritmos', eixo: 'ccc', horas: 17, situacao: 'AP', nota: null, frequencia: null },
];

$('#exemplo').addEventListener('click', () => {
  componentes = structuredClone(EXEMPLO);
  render();
});

$('#tema').addEventListener('click', () => {
  const atual = document.documentElement.dataset.theme;
  const escuro = atual === 'dark'
    || (!atual && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = escuro ? 'light' : 'dark';
});

function renderLista() {
  const alvo = $('#lista');
  alvo.replaceChildren();
  if (!componentes.length) {
    alvo.append(el('p', { className: 'empty',
      textContent: 'Nenhum componente lançado. Copie do histórico escolar, ou carregue o exemplo.' }));
    return;
  }
  const corpo = el('tbody');
  componentes.forEach((c, i) => {
    const tr = el('tr', {}, [
      el('td', { textContent: c.codigo }),
      el('td', { textContent: c.nome }),
      el('td', { textContent: EIXOS[c.eixo]?.rotulo ?? c.eixo }),
      el('td', { className: 'num', textContent: c.horas }),
      el('td', {}, el('span', {
        className: 'pill ' + (SITUACOES[c.situacao]?.conclui ? 'ok'
          : SITUACOES[c.situacao]?.reprova ? 'bad' : 'warn'),
        textContent: c.situacao,
      })),
      el('td', { className: 'num', textContent: c.nota ?? '—' }),
      el('td', { className: 'num', textContent: c.frequencia == null ? '—' : c.frequencia + '%' }),
    ]);
    const bt = el('button', { className: 'del', type: 'button', textContent: '×',
                              title: 'Remover ' + c.codigo });
    bt.addEventListener('click', () => { componentes.splice(i, 1); render(); });
    tr.append(el('td', {}, bt));
    corpo.append(tr);
  });
  alvo.append(el('table', {}, [
    el('thead', {}, el('tr', {}, [
      el('th', { textContent: 'Código' }), el('th', { textContent: 'Nome' }),
      el('th', { textContent: 'Eixo' }), el('th', { className: 'num', textContent: 'Horas' }),
      el('th', { textContent: 'Sit.' }), el('th', { className: 'num', textContent: 'Nota' }),
      el('th', { className: 'num', textContent: 'Freq.' }), el('th', {}),
    ])),
    corpo,
  ]));
}

function renderResumo() {
  const alvo = $('#resumo');
  alvo.replaceChildren();
  let r;
  try {
    r = resumo(componentes);
  } catch (e) {
    alvo.append(el('p', { className: 'empty', textContent: 'Dado inválido: ' + e.message }));
    return;
  }

  const corpo = el('tbody');
  for (const id of EIXO_IDS) {
    const e = r.eixos[id];
    const barra = el('div', { className: 'bar' },
      el('i', { className: e.percentual >= 100 ? 'full' : '',
                style: `width:${e.percentual}%` }));
    corpo.append(el('tr', {}, [
      el('td', { textContent: e.rotulo }),
      el('td', { className: 'num', textContent: h(e.exigido) }),
      el('td', { className: 'num', textContent: h(e.concluido) }),
      el('td', { className: 'num', textContent: e.emCurso ? h(e.emCurso) : '—' }),
      el('td', { className: 'num', textContent: h(e.aCumprir) }),
      el('td', { style: 'width:28%' }, barra),
      el('td', { className: 'num', textContent: e.percentual + '%' }),
    ]));
  }
  alvo.append(el('table', {}, [
    el('thead', {}, el('tr', {}, [
      el('th', { textContent: 'Eixo' }),
      el('th', { className: 'num', textContent: 'Exigido' }),
      el('th', { className: 'num', textContent: 'Concluído' }),
      el('th', { className: 'num', textContent: 'Em curso' }),
      el('th', { className: 'num', textContent: 'A cumprir' }),
      el('th', {}), el('th', { className: 'num', textContent: '%' }),
    ])),
    corpo,
  ]));

  const g = r.gateTcc;
  alvo.append(el('div', { className: 'total' }, [
    el('b', { textContent: r.total.percentual.toLocaleString('pt-BR') + '%' }),
    el('span', { textContent: `do curso integralizado — ${h(r.total.aproveitado)} de ${h(r.total.exigido)}` }),
    el('span', { className: 'pill ' + (g.liberado ? 'ok' : 'warn'),
      textContent: g.liberado
        ? `${COMPONENTE_TCC} liberado`
        : `faltam ${h(g.faltam)} para ${COMPONENTE_TCC}` }),
  ]));

  alvo.append(el('p', { className: 'note', textContent:
    `O gate de 60% do curso para o ${COMPONENTE_TCC} é ${h(HORAS_GATE_TCC)}. `
    + `Horas excedentes num eixo não integralizam outro, por isso o percentual usa `
    + `o aproveitado em cada eixo (${h(r.total.aproveitado)}), não o total lançado `
    + `(${h(r.total.concluido)}). Os eixos do PPC somam ${h(DIVERGENCIA_ARREDONDAMENTO + r.total.exigido)} `
    + `por arredondamento, contra as ${h(r.total.exigido)} do total declarado.` }));
}

function renderRegras() {
  const alvo = $('#regras');
  alvo.replaceChildren();
  if (!componentes.length) {
    alvo.append(el('p', { className: 'empty',
      textContent: 'Lance os componentes para ver as verificações.' }));
    return;
  }

  // Art. 171 — desempenho acadêmico insuficiente.
  const a = art171(componentes, []);
  alvo.append(el('h3', { textContent: 'Art. 171 — desempenho acadêmico insuficiente' }));
  const corpo = el('tbody');
  for (const hip of a.hipoteses) {
    corpo.append(el('tr', {}, [
      el('td', { textContent: hip.id }),
      el('td', { textContent: hip.criterio }),
      el('td', { className: 'num', textContent: `${hip.atual} / ${hip.limite}` }),
      el('td', {}, el('span', {
        className: 'pill ' + (hip.enquadrado ? 'bad' : hip.proximo ? 'warn' : 'ok'),
        textContent: hip.enquadrado ? 'enquadrado' : hip.proximo ? 'falta 1' : 'não',
      })),
      el('td', { textContent: hip.detalhe.join(', ') || '—' }),
    ]));
  }
  alvo.append(el('table', {}, [
    el('thead', {}, el('tr', {}, [
      el('th', { textContent: 'Hip.' }), el('th', { textContent: 'Critério' }),
      el('th', { className: 'num', textContent: 'Atual' }),
      el('th', { textContent: 'Situação' }), el('th', { textContent: 'Componentes' }),
    ])),
    corpo,
  ]));
  alvo.append(el('p', { className: 'note', textContent:
    'A hipótese I depende do CRA e do número de aprovações e reprovações por período '
    + '(art. 116, § 3º), que esta versão ainda não recebe. O desligamento se dá por '
    + 'processo administrativo da PROGRAD (art. 172), nunca automaticamente.' }));

  // Arts. 128 a 131 — portas de recuperação.
  const comRecuperacao = componentes
    .map((c) => ({ c, portas: recuperacao(c) }))
    .filter((x) => x.portas.length);
  if (comRecuperacao.length) {
    alvo.append(el('h3', { textContent: 'Arts. 128 a 131 — recuperação alcançável' }));
    const t = el('tbody');
    for (const { c, portas } of comRecuperacao) {
      t.append(el('tr', {}, [
        el('td', { textContent: `${c.codigo} — ${c.nome}` }),
        el('td', { className: 'num', textContent: `${c.nota} / ${c.frequencia}%` }),
        el('td', { textContent: portas.map((p) => `${p.estrategia} (art. ${p.artigo})`).join(' · ') }),
      ]));
    }
    alvo.append(el('table', {}, [
      el('thead', {}, el('tr', {}, [
        el('th', { textContent: 'Componente' }),
        el('th', { className: 'num', textContent: 'Nota / freq.' }),
        el('th', { textContent: 'Estratégias alcançadas' }),
      ])),
      t,
    ]));
    alvo.append(el('p', { className: 'note', textContent:
      'Quem é aprovado por recuperação registra 60 no histórico, não a nota real obtida '
      + '(art. 129, § 5º), e esse 60 entra no CRA. Quem falta a uma atividade de '
      + 'recuperação não recebe nova oportunidade (art. 132).' }));
  }

  // Art. 121 — perda de prioridade de matrícula por abandono.
  const perdas = perdaPrioridade(componentes);
  if (perdas.length) {
    alvo.append(el('h3', { textContent: 'Art. 121 — prioridade de matrícula perdida' }));
    alvo.append(el('p', { className: 'empty', textContent:
      perdas.map((p) => `${p.codigo} (${p.abandonos} abandono${p.abandonos > 1 ? 's' : ''})`).join(' · ') }));
    alvo.append(el('p', { className: 'note', textContent:
      'A perda de prioridade vale independentemente do tempo decorrido entre o abandono '
      + 'e a nova tentativa de matrícula: não prescreve. Abandono é o critério I do '
      + 'art. 106; o CRA é o último.' }));
  }

  const n = contagem(componentes);
  alvo.append(el('p', { className: 'note', textContent:
    `Lançados: ${componentes.length} componentes — ${n.AP} AP · ${n.EC} EC · ${n.RN} RN · `
    + `${n.RF} RF · ${n.RA} RA · ${n.CC} CC. Tempo máximo de integralização do curso: `
    + `${SEMESTRES_MAXIMO} semestres.` }));
}

// Link de demonstração: index.html?exemplo carrega o histórico fictício de amostra.
if (new URLSearchParams(location.search).has('exemplo')) {
  componentes = structuredClone(EXEMPLO);
}

function render() {
  salvar();
  renderLista();
  renderResumo();
  renderRegras();
}

render();

// ---------------------------------------------------------------------------
// Importação do PDF do histórico
// ---------------------------------------------------------------------------

import { parseHistorico, prontoParaImportar } from './parser.js';

const PDFJS_VERSAO = '4.0.379';
const PDFJS_BASE = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSAO}`;

let revisao = [];

async function carregaPdfJs() {
  const mod = await import(/* @vite-ignore */ `${PDFJS_BASE}/pdf.min.mjs`);
  mod.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}/pdf.worker.min.mjs`;
  return mod;
}

async function textoDoPdf(arquivo) {
  const pdfjs = await carregaPdfJs();
  const doc = await pdfjs.getDocument({ data: await arquivo.arrayBuffer() }).promise;
  const paginas = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const pagina = await doc.getPage(n);
    const conteudo = await pagina.getTextContent();
    // Reconstrói as linhas pela coordenada vertical de cada fragmento.
    const porLinha = new Map();
    for (const item of conteudo.items) {
      const y = Math.round(item.transform[5]);
      if (!porLinha.has(y)) porLinha.set(y, []);
      porLinha.get(y).push(item.str);
    }
    const ys = [...porLinha.keys()].sort((a, b) => b - a);
    paginas.push(ys.map((y) => porLinha.get(y).join(' ')).join('\n'));
  }
  return paginas.join('\n');
}

$('#pdf-botao').addEventListener('click', () => $('#pdf-arquivo').click());

$('#pdf-arquivo').addEventListener('change', async (ev) => {
  const arquivo = ev.target.files[0];
  ev.target.value = '';
  if (!arquivo) return;

  const status = $('#pdf-status');
  status.textContent = 'Lendo o PDF…';
  try {
    const texto = await textoDoPdf(arquivo);
    const r = parseHistorico(texto);
    revisao = r.componentes;
    status.textContent =
      `${r.resumo.total} componente(s) encontrados — ${r.resumo.alta} completos, `
      + `${r.resumo.revisar} precisam de revisão. `
      + `${r.ignoradas.length} linha(s) ignoradas.`;
    renderRevisao(r);
  } catch (e) {
    status.textContent = 'Não foi possível ler o PDF: ' + e.message;
    revisao = [];
    $('#revisao').replaceChildren();
  }
});

function renderRevisao(r) {
  const alvo = $('#revisao');
  alvo.replaceChildren();
  if (!revisao.length) return;

  alvo.append(el('h3', { textContent: 'Conferência antes de importar' }));

  const corpo = el('tbody');
  revisao.forEach((c, i) => {
    const sel = el('select');
    sel.append(el('option', { value: '', textContent: '— eixo —' }));
    for (const id of EIXO_IDS) {
      sel.append(el('option', { value: id, textContent: EIXOS[id].rotulo, selected: c.eixo === id }));
    }
    sel.addEventListener('change', () => { c.eixo = sel.value || null; renderRevisao(r); });

    const sit = el('select');
    sit.append(el('option', { value: '', textContent: '—' }));
    for (const [id, s] of Object.entries(SITUACOES)) {
      sit.append(el('option', { value: id, textContent: id, selected: c.situacao === id }));
    }
    sit.addEventListener('change', () => { c.situacao = sit.value || null; renderRevisao(r); });

    const horas = el('input', { type: 'number', value: c.horas ?? '', min: '0',
                                style: 'width:5.5em' });
    horas.addEventListener('input', () => {
      c.horas = horas.value === '' ? null : Number(horas.value);
      renderRevisao(r);
    });

    const pronto = prontoParaImportar(c);
    corpo.append(el('tr', {}, [
      el('td', { textContent: c.codigo }),
      el('td', { textContent: c.nome || '(sem nome)' }),
      el('td', {}, sel),
      el('td', {}, horas),
      el('td', {}, sit),
      el('td', { className: 'num', textContent: c.nota ?? '—' }),
      el('td', { className: 'num', textContent: c.frequencia == null ? '—' : c.frequencia + '%' }),
      el('td', {}, el('span', {
        className: 'pill ' + (pronto ? 'ok' : c.confianca === 'baixa' ? 'bad' : 'warn'),
        textContent: pronto ? 'pronto' : (c.faltando.length ? c.faltando.join(', ') : 'eixo'),
      })),
    ]));
  });

  alvo.append(el('table', {}, [
    el('thead', {}, el('tr', {}, [
      el('th', { textContent: 'Código' }), el('th', { textContent: 'Nome' }),
      el('th', { textContent: 'Eixo' }), el('th', { textContent: 'Horas' }),
      el('th', { textContent: 'Sit.' }), el('th', { className: 'num', textContent: 'Nota' }),
      el('th', { className: 'num', textContent: 'Freq.' }), el('th', { textContent: 'Estado' }),
    ])),
    corpo,
  ]));

  const prontos = revisao.filter(prontoParaImportar);
  const bt = el('button', { type: 'button',
    textContent: `Importar ${prontos.length} de ${revisao.length}`,
    disabled: prontos.length === 0 });
  bt.addEventListener('click', () => {
    componentes.push(...prontos.map((c) => ({
      codigo: c.codigo, nome: c.nome, eixo: c.eixo, horas: c.horas,
      situacao: c.situacao, nota: c.nota, frequencia: c.frequencia,
    })));
    revisao = revisao.filter((c) => !prontoParaImportar(c));
    $('#pdf-status').textContent = `${prontos.length} componente(s) importados.`;
    renderRevisao(r);
    render();
  });

  const acoes = el('div', { className: 'actions', style: 'margin-top:12px' }, bt);
  const limpar = el('button', { className: 'ghost', type: 'button', textContent: 'Descartar extração' });
  limpar.addEventListener('click', () => {
    revisao = [];
    $('#pdf-status').textContent = '';
    alvo.replaceChildren();
  });
  acoes.append(limpar);
  alvo.append(acoes);

  if (r.repetidos.length) {
    alvo.append(el('p', { className: 'note', textContent:
      'Componentes com mais de uma tentativa no histórico: '
      + r.repetidos.map((x) => `${x.codigo} (${x.tentativas})`).join(' · ')
      + '. Mantenha todas as linhas: o art. 171 conta tentativas, não componentes.' }));
  }
}

// ---------------------------------------------------------------------------
// Cronograma projetado
// ---------------------------------------------------------------------------

import { projeta, verifica } from './cronograma.js';
import { resumo as resumoEixos } from './integralizacao.js';
import { MATRIZ } from './matriz.js';
import { pendentes as pendentesDaMatriz, deficitEletivas } from './pendencias.js';

$('#form-cronograma').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(ev.target));
  renderCronograma({
    semestreInicial: d.semestreInicial,
    aceRestante: Number(d.ace),
    cccRestante: Number(d.ccc),
    maxHorasSemanais: Number(d.teto),
  });
});

function renderCronograma(opcoes) {
  const alvo = $('#cronograma');
  alvo.replaceChildren();

  if (!componentes.length) {
    alvo.append(el('p', { className: 'empty',
      textContent: 'Lance o histórico antes de projetar o cronograma.' }));
    return;
  }

  // O que o histórico mostra em aberto vem primeiro; o resto sai da matriz
  // 202301G014 inteira, para a projeção não terminar no fim da lista lançada.
  const abertos = componentes
    .filter((c) => c.situacao !== 'AP')
    .map((c) => ({ ...c, prerequisitos: c.prerequisitos ?? [] }));
  const vistos = new Set(abertos.map((c) => c.codigo));
  const pendentes = [...abertos,
    ...pendentesDaMatriz(componentes).filter((c) => !vistos.has(c.codigo))];

  const d = deficitEletivas(componentes);
  alvo.append(el('p', { className: 'note', textContent:
    `Pendências tiradas da matriz ${MATRIZ.matriz} (${MATRIZ.componentes.length} componentes) `
    + `cruzada com o histórico lançado. Eletiva a escolher entra como bloco de reserva: `
    + `faltam ${d.faltaSubgrupoA} h-aula do Subgrupo A e ${d.faltaSubgrupoB} do Subgrupo B.` }));

  let horasConcluidas = 0;
  try {
    horasConcluidas = resumoEixos(componentes).total.aproveitado;
  } catch { /* lista inconsistente: projeta a partir de zero */ }

  const p = projeta({ pendentes, horasConcluidas, ...opcoes });
  const v = verifica(p, opcoes.maxHorasSemanais);

  for (const s of p.semestres) {
    alvo.append(el('h3', { textContent:
      `${s.rotulo} — ${s.horasAulaSemanais} h-aula/semana (folga ${s.folga})` }));
    const corpo = el('tbody');
    for (const c of s.componentes) {
      corpo.append(el('tr', {}, [
        el('td', { textContent: c.codigo }),
        el('td', { textContent: c.nome }),
        el('td', { className: 'num', textContent: h(c.horas) }),
        el('td', { className: 'num', textContent: c.horasSemanais + ' h/sem' }),
        el('td', { textContent: (c.prerequisitos ?? []).join(', ') || '—' }),
      ]));
    }
    corpo.append(el('tr', {}, [
      el('td', { textContent: '' }),
      el('td', { textContent: `ACE ${s.ace} h · CCC ${s.ccc} h` }),
      el('td', { className: 'num', textContent: s.horasAoFim + ' h' }),
      el('td', { className: 'num', textContent: s.percentualAoFim + '%' }),
      el('td', { textContent: 'ao fim do semestre' }),
    ]));
    alvo.append(el('table', {}, [
      el('thead', {}, el('tr', {}, [
        el('th', { textContent: 'Código' }), el('th', { textContent: 'Nome completo' }),
        el('th', { className: 'num', textContent: 'Carga' }),
        el('th', { className: 'num', textContent: 'Semanal' }),
        el('th', { textContent: 'Pré-req.' }),
      ])),
      corpo,
    ]));
  }

  alvo.append(el('div', { className: 'total' }, [
    el('b', { textContent: p.colacao ?? '—' }),
    el('span', { textContent: 'semestre projetado de colação' }),
    el('span', { className: 'pill ' + (v.ok ? 'ok' : 'bad'),
      textContent: v.ok ? 'cronograma válido' : `${v.problemas.length} problema(s)` }),
    p.tcc
      ? el('span', { className: 'pill ok',
          textContent: `${COMPONENTE_TCC} em ${p.tcc.semestre} (${p.tcc.percentualAoFim}%)` })
      : el('span', { className: 'pill warn', textContent: `${COMPONENTE_TCC} não alocado` }),
  ]));

  for (const texto of [...v.problemas, ...p.avisos]) {
    alvo.append(el('p', { className: 'note', textContent: '⚠ ' + texto }));
  }
}

// Na demonstração, projeta já na carga para que a página mostre o fluxo inteiro.
if (new URLSearchParams(location.search).has('exemplo')) {
  $('#form-cronograma').requestSubmit();
}
