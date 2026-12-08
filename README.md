# Integralização SI/UFLA

**No ar:** <https://vitormoreiradesenvolvedor.github.io/historico-si-ufla/>
· [demonstração com histórico fictício](https://vitormoreiradesenvolvedor.github.io/historico-si-ufla/?exemplo)

Calcula quanto do curso de Sistemas de Informação da UFLA você já integralizou,
a partir dos componentes do histórico escolar, e confronta o resultado com as
travas da Resolução CEPE nº 98, de 14 de maio de 2026.

**O histórico não sai da sua máquina.** Não há servidor, não há requisição de
rede, não há analytics. O cálculo roda no navegador e o que você digita fica em
`localStorage`, apenas nesse computador.

## O problema

O SIG informa o percentual de curso concluído, mas não separa o que falta por
eixo do PPC, não diz quantas horas faltam para liberar o TCC, e não cruza o
histórico com as hipóteses de desligamento do art. 171. Quem precisa dessas
contas — para o Diagnóstico de GCC265, para decidir matrícula, ou para saber se
dá tempo — faz na mão, e erra.

## O que a ferramenta faz

### Importa o PDF do histórico

Lê o PDF no próprio navegador com pdf.js, reconstrói as linhas pela coordenada
vertical dos fragmentos de texto e extrai os componentes. O resultado passa por
uma tela de conferência: cada linha mostra o que foi extraído, o que ficou
faltando e qual a confiança, e só entra no cálculo depois que você classifica o
eixo e confirma. O eixo nunca vem do histórico — é decisão de quem usa.

Tentativas repetidas do mesmo componente são preservadas, não deduplicadas: o
art. 171 conta tentativas.

### Projeta o cronograma até a colação

Aloca os componentes pendentes em semestres respeitando, nesta ordem: o
pré-requisito concluído em semestre anterior, o teto de 32 horas-aula semanais
do art. 55, e o gate de 60% do curso para o `TCC1448`. Distribui as horas de ACE
e de CCC ao longo dos semestres, em contas separadas, no ritmo de referência do
PPC (62 h e 17 h por semestre) — e estende a projeção se as horas não couberem
no número de semestres que os componentes exigiriam.

Ao fim, confere a própria projeção contra as travas do enunciado e lista o que
estiver violado.

### Confere a integralização

- Distribui as horas concluídas nos cinco eixos do PPC: obrigatórios (1983 h),
  eletivos (284 h), ACE (310 h), TCC/Estágio (340 h) e CCC (84 h).
- Calcula o percentual do curso sobre as 3000,67 h totais, **sem deixar hora
  excedente num eixo integralizar outro**.
- Mostra quantas horas faltam para o gate de 60% que libera o `TCC1448`
  (1800,40 h).
- Aponta em quais hipóteses do art. 171 o histórico se enquadra, e quais estão
  a uma ocorrência de fechar.
- Lista, por componente reprovado, quais das quatro portas de recuperação dos
  arts. 128 a 131 a nota e a frequência alcançam.
- Sinaliza os componentes em que a prioridade de matrícula foi perdida por
  abandono (art. 121, parágrafo único) — que não prescreve.

## Rodar

Qualquer servidor estático. Os módulos são ES modules, então abrir o arquivo
direto com `file://` não funciona.

```
python3 -m http.server 8000
```

Depois, `http://localhost:8000`. Para ver a ferramenta já preenchida com um
histórico fictício: `http://localhost:8000/?exemplo`.

## Testes

```
npm test
```

44 testes em `test/`, sem dependência externa (`node --test`). Cobrem o motor de
integralização e cada regra implementada da CEPE 98/2026. Os casos de
recuperação reproduzem os quatro estudantes do estudo de dirigido da Aula 03
(Caio 52/80%, Duda 44/78%, Enzo 38/90%, Fê 58/60%).

## Estrutura

| Arquivo | Responsabilidade |
|---|---|
| `src/ppc.js` | dados do PPC de SI e da matriz 202301G014; nenhuma lógica |
| `src/integralizacao.js` | motor de cálculo por eixo e gate do TCC |
| `src/regras.js` | verificações da Resolução CEPE nº 98/2026 |
| `src/parser.js` | extração de componentes do texto do histórico |
| `src/cronograma.js` | projeção dos semestres e verificação das travas |
| `src/app.js` | interface e persistência local |
| `index.html` | página única, sem etapa de build |

## Limites conhecidos

- O layout do histórico da UFLA não é um formato publicado e muda entre versões
  do SIG. O parser extrai candidatos e marca a confiança de cada linha; a
  conferência antes de importar não é opcional.
- pdf.js é carregado de CDN (cdnjs). É a única dependência externa, e só é
  buscada quando você seleciona um PDF — a ferramenta funciona inteira sem ela.
- A hipótese I do art. 171 depende do CRA e do número de aprovações e
  reprovações **por período** (art. 116, § 3º), que esta versão ainda não
  recebe: a hipótese aparece sempre com 0 períodos apurados.
- Os valores por eixo do PPC somam 3001 h, contra as 3000,67 h do total
  declarado. A diferença de 0,33 h é arredondamento do próprio documento; o
  total é usado como referência para os percentuais, e a divergência é exibida
  na interface em vez de escondida.
- A classificação de um componente entre eletivo, ACE e CCC é informada por
  quem usa. A ferramenta não decide se uma atividade é extensionista, nem
  verifica o mínimo de 204 h-aula em Administração e Humanas.

## Não substitui

O histórico oficial, o SIG, nem a Secretaria Integrada do ICET. É um
conferidor, não uma fonte. Divergência entre esta ferramenta e o SIG: o SIG
está certo.

## Referências

- UFLA. Projeto Pedagógico do Curso de Sistemas de Informação (Bacharelado).
- UFLA. Matriz curricular 202301G014.
- UFLA. Resolução CEPE nº 98, de 14 de maio de 2026 — Regulamento dos Cursos de
  Graduação. Base Jurídica da PROGRAD.
