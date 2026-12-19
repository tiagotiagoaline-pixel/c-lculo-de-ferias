"use strict";
/*
 * Cálculo de férias CLT — estimativa com as tabelas de 2026.
 *
 * INSS 2026 (empregado/doméstico/avulso, Portaria Interministerial
 * MPS/MF nº 13/2026): faixas progressivas até o teto de R$ 8.475,55.
 * IRRF mensal 2026 (Receita Federal): tabela progressiva, dedução por
 * dependente de R$ 189,59, desconto simplificado de R$ 607,20 e a
 * redução da Lei nº 15.270/2025 (imposto zero até R$ 5.000 de
 * rendimento tributável; redução parcial até R$ 7.350).
 *
 * O abono pecuniário (venda de dias) e o terço sobre ele não sofrem
 * desconto de INSS nem de IRRF. Férias gozadas + terço são tributáveis.
 * Resultado é uma estimativa: médias de variáveis, adiantamento de 13º,
 * pensão e outros descontos da folha podem mudar o valor final.
 */
const TABELAS_2026 = {
  inss: [
    { ate: 1621.0, aliquota: 0.075 },
    { ate: 2902.84, aliquota: 0.09 },
    { ate: 4354.27, aliquota: 0.12 },
    { ate: 8475.55, aliquota: 0.14 },
  ],
  irrf: [
    { ate: 2428.8, aliquota: 0, deduzir: 0 },
    { ate: 2826.65, aliquota: 0.075, deduzir: 182.16 },
    { ate: 3751.05, aliquota: 0.15, deduzir: 394.16 },
    { ate: 4664.68, aliquota: 0.225, deduzir: 675.49 },
    { ate: Infinity, aliquota: 0.275, deduzir: 908.73 },
  ],
  deducaoDependente: 189.59,
  descontoSimplificado: 607.2,
};

const arredondar = (v) => Math.round((v + 1e-9) * 100) / 100;

function calcularInss(base, tabelas = TABELAS_2026) {
  let desconto = 0;
  let anterior = 0;
  for (const faixa of tabelas.inss) {
    if (base <= anterior) break;
    desconto += (Math.min(base, faixa.ate) - anterior) * faixa.aliquota;
    anterior = faixa.ate;
  }
  return arredondar(desconto);
}

function impostoPelaTabela(base, tabelas = TABELAS_2026) {
  const faixa = tabelas.irrf.find((f) => base <= f.ate);
  return Math.max(0, base * faixa.aliquota - faixa.deduzir);
}

/* Redução mensal da Lei nº 15.270/2025, sobre o rendimento tributável. */
function reducaoIrrf(rendimentoTributavel, imposto) {
  if (rendimentoTributavel <= 5000) return imposto; // zera o imposto
  if (rendimentoTributavel <= 7350) {
    return Math.min(imposto, Math.max(0, 978.62 - 0.133145 * rendimentoTributavel));
  }
  return 0;
}

function calcularIrrf(rendimentoTributavel, inss, dependentes = 0, tabelas = TABELAS_2026) {
  const deducoesLegais = inss + dependentes * tabelas.deducaoDependente;
  const impostoLegal = impostoPelaTabela(Math.max(0, rendimentoTributavel - deducoesLegais), tabelas);
  const impostoSimplificado = impostoPelaTabela(
    Math.max(0, rendimentoTributavel - tabelas.descontoSimplificado),
    tabelas
  );
  const imposto = Math.min(impostoLegal, impostoSimplificado);
  return arredondar(Math.max(0, imposto - reducaoIrrf(rendimentoTributavel, imposto)));
}

/**
 * @param {object} entrada
 * @param {number} entrada.salarioBruto salário mensal bruto (R$)
 * @param {number} [entrada.mediaVariaveis] média mensal de horas extras/comissões (R$)
 * @param {number} [entrada.diasGozados] dias de férias gozados (padrão 30)
 * @param {number} [entrada.diasAbono] dias vendidos — abono pecuniário (máx. 10)
 * @param {number} [entrada.dependentes] dependentes para o IRRF
 * @param {number} [entrada.outrosDescontos] outros descontos (R$)
 */
function calcularFerias(entrada, tabelas = TABELAS_2026) {
  const {
    salarioBruto,
    mediaVariaveis = 0,
    diasGozados = 30,
    diasAbono = 0,
    dependentes = 0,
    outrosDescontos = 0,
  } = entrada;
  if (!(salarioBruto > 0)) throw new Error("Informe um salário bruto maior que zero.");
  if (diasGozados < 0 || diasGozados > 30) throw new Error("Dias gozados devem ficar entre 0 e 30.");
  if (diasAbono < 0 || diasAbono > 10) throw new Error("O abono pecuniário é de no máximo 10 dias.");

  const remuneracao = salarioBruto + mediaVariaveis;
  const valorDia = remuneracao / 30;

  const ferias = valorDia * diasGozados;
  const tercoFerias = ferias / 3;
  const abono = valorDia * diasAbono;
  const tercoAbono = abono / 3;

  const tributavel = ferias + tercoFerias;
  const inss = calcularInss(tributavel, tabelas);
  const irrf = calcularIrrf(tributavel, inss, dependentes, tabelas);

  const totalBruto = tributavel + abono + tercoAbono;
  const totalDescontos = inss + irrf + outrosDescontos;

  return {
    remuneracao: arredondar(remuneracao),
    ferias: arredondar(ferias),
    tercoFerias: arredondar(tercoFerias),
    abono: arredondar(abono),
    tercoAbono: arredondar(tercoAbono),
    totalBruto: arredondar(totalBruto),
    inss,
    irrf,
    outrosDescontos: arredondar(outrosDescontos),
    totalDescontos: arredondar(totalDescontos),
    totalLiquido: arredondar(totalBruto - totalDescontos),
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { TABELAS_2026, calcularInss, calcularIrrf, calcularFerias };
}
