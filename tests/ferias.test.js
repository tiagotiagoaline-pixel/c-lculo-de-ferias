const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calcularInss, calcularIrrf, calcularFerias } = require("../ferias.js");

test("INSS progressivo 2026 respeita o teto", () => {
  assert.equal(calcularInss(1621), 121.58);
  assert.equal(calcularInss(100000), 988.09);
});

test("IRRF zerado até R$ 5.000 de rendimento tributável (Lei 15.270/2025)", () => {
  assert.equal(calcularIrrf(4666.67, calcularInss(4666.67), 0), 0);
});

test("30 dias de férias com salário de R$ 3.500", () => {
  const r = calcularFerias({ salarioBruto: 3500, diasGozados: 30 });
  assert.equal(r.ferias, 3500);
  assert.equal(r.tercoFerias, 1166.67);
  assert.equal(r.totalBruto, 4666.67);
  assert.equal(r.inss, 454.85);
  assert.equal(r.irrf, 0);
  assert.equal(r.totalLiquido, 4211.82);
});

test("abono pecuniário não sofre INSS nem IRRF", () => {
  const semAbono = calcularFerias({ salarioBruto: 9000, diasGozados: 20 });
  const comAbono = calcularFerias({ salarioBruto: 9000, diasGozados: 20, diasAbono: 10 });
  assert.equal(comAbono.inss, semAbono.inss);
  assert.equal(comAbono.irrf, semAbono.irrf);
  assert.equal(comAbono.abono, 3000);
  assert.equal(comAbono.tercoAbono, 1000);
});

test("rejeita abono acima de 10 dias", () => {
  assert.throws(() => calcularFerias({ salarioBruto: 3000, diasAbono: 11 }));
});
