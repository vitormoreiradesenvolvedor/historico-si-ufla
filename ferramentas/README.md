# Gerador do Diagnóstico Individual (GCC265 · I1)

Monta o PDF do Diagnóstico a partir do histórico exportado da ferramenta web,
calculando todos os números — integralização por eixo, percentual, gate do
TCC1448, hipóteses do art. 171, portas de recuperação e o cronograma projetado.

## Como usar

**1. Lance o histórico.** Abra a [ferramenta](https://vitormoreiradesenvolvedor.github.io/historico-si-ufla/),
importe o PDF do histórico escolar ou digite os componentes, confira linha a
linha e classifique o eixo de cada um. Clique em **Exportar JSON** e salve como
`historico-si.json`.

**2. Preencha o que só você tem.**

```
cp dados_pessoais.exemplo.json dados_pessoais.json
```

Abra e substitua cada campo entre colchetes: matrícula, e-mail institucional,
protocolo do formulário, CRA por período, os 12 campos da SWOT, a rota de TCC e
a declaração de uso de IA. Os componentes que faltam da matriz **não** precisam
ser digitados: saem da própria matriz (ver abaixo).

**3. Gere.**

```
python3 gerar_diagnostico.py historico-si.json dados_pessoais.json
```

Sai `GCC265_Diagnostico_SeuNome.pdf`, pronto para entregar.

## O gerador se recusa a emitir PDF incompleto

Enquanto houver campo de modelo por preencher, ou quadrante da SWOT com menos
de 3 itens, ou item de SWOT sem evidência, ele lista as pendências e não grava
nada. O instrumento declara que os dados vieram do histórico e do SIG sem
estimativa — um PDF com `[copiar do SIG]` impresso tornaria essa declaração
falsa.

## Paridade com a ferramenta web

O gerador usa o port Python em `regras_ppc.py`; a ferramenta usa os módulos
JavaScript em `../src/`. `test_paridade.py` roda as mesmas fixtures nos dois e
compara resultado a resultado, para que o PDF entregue não divirja da tela.

```
python3 -m unittest test_paridade -v
```

## Exemplo completo

`exemplo/` tem um histórico e um conjunto de dados **fictícios**, com o nome
"Estudante Exemplo" justamente para não se confundir com entrega real. Serve
para ver o formato antes de preencher o seu:

```
cd exemplo && python3 ../gerar_diagnostico.py historico-si.json dados_pessoais.json
```

## O que o gerador não faz

- Não inventa dado nenhum. Todo número sai do histórico que você exportou.
- Não escreve a sua SWOT. Os 12 campos vêm do seu JSON, e cada item exige
  evidência: nota, código de componente, percentual, artigo ou edital com prazo.
- Não escolhe a sua eletiva. A matriz oferece 86 eletivas para 340 horas-aula;
  o que falta de cada subgrupo entra no cronograma como bloco de reserva
  (`ELETIVA-A`, `ELETIVA-B`), com o subgrupo e a carga nomeados.
- Não adivinha o que o histórico não traz. Se o histórico importado estiver
  incompleto, componente já concluído aparece como pendente e a colação sai mais
  tarde do que será — e o PDF diz isso em letra impressa.

## A matriz 202301G014 está carregada por inteiro

`matriz_202301G014.json` traz os 123 componentes do Currículo Pleno emitido pela
PROGRAD — 37 obrigatórios (2.720 horas-aula), 39 eletivas do Subgrupo A e 47 do
Subgrupo B — com período, créditos, carga e pré-requisito de cada um. O JSON é a
fonte única: `pendencias.py` o lê direto e `src/matriz.js` é gerado dele.

```
python3 gerar_matriz_js.py     # depois de qualquer alteração no JSON
```

A lista de pendências do cronograma é a matriz menos o que o histórico concluiu,
e não é digitada à mão. `pendentes_extras` continua aceito, para o que não está
na matriz: aproveitamento de outro curso, componente extinto, equivalência.

### Sobre as unidades

O Currículo Pleno publica carga em hora-aula de 50 min; a tabela de eixos da
Aula 02 publica o TCC/Estágio na mesma hora-aula (340) e os demais eixos em
hora-relógio. Quem manda sobre quanto um eixo exige é o PPC; a matriz manda
sobre qual componente é e quanto ele vale. Sem esse ajuste, aprovar a matriz
inteira pararia em 94,33% do eixo de TCC/Estágio e o curso nunca fecharia 100%
— há teste cobrindo exatamente isso.
