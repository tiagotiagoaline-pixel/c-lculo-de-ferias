# Cálculo de Férias CLT

Calculadora de férias para trabalhadores CLT: férias, terço constitucional,
abono pecuniário (venda de até 10 dias) e descontos de INSS e IRRF com as
tabelas de 2026.

## Como usar

Abra o `index.html` no navegador — não precisa instalar nada. Para publicar,
ative o GitHub Pages na branch `main` e a calculadora fica no ar.

Para usar só a lógica em outro projeto:

```js
const { calcularFerias } = require("./ferias.js");

calcularFerias({
  salarioBruto: 3500,
  mediaVariaveis: 0,   // média mensal de horas extras/comissões
  diasGozados: 20,
  diasAbono: 10,       // dias vendidos (máx. 10)
  dependentes: 0,
  outrosDescontos: 0,
});
// → { ferias, tercoFerias, abono, tercoAbono, totalBruto,
//     inss, irrf, totalDescontos, totalLiquido, ... }
```

## Regras aplicadas

- **Terço constitucional**: 1/3 sobre as férias e sobre o abono.
- **Abono pecuniário**: não sofre desconto de INSS nem de IRRF.
- **INSS 2026** (empregado/doméstico/avulso, Portaria Interministerial
  MPS/MF nº 13/2026): alíquotas progressivas de 7,5% a 14%, teto de
  R$ 8.475,55.
- **IRRF mensal 2026** (Receita Federal): tabela progressiva, dedução de
  R$ 189,59 por dependente, desconto simplificado de R$ 607,20 quando mais
  vantajoso e a redução da Lei nº 15.270/2025 (imposto zero até R$ 5.000 de
  rendimento tributável, redução parcial até R$ 7.350).

> Estimativa: o valor final pode variar conforme médias de variáveis,
> adiantamento de 13º, pensão alimentícia e outros descontos da folha.

## Testes

```sh
node --test
```
