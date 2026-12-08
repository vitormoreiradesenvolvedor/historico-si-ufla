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
protocolo do formulário, CRA por período, os 12 campos da SWOT, os componentes
que ainda faltam da matriz 202301G014 e a declaração de uso de IA.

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
- Não conhece a matriz 202301G014. Enquanto você não listar os componentes que
  faltam em `pendentes_extras`, a data de colação é o fim da lista informada,
  não o fim do curso — e o PDF diz isso em letra impressa.
