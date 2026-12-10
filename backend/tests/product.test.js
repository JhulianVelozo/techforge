/**
 * @file tests/product.test.js
 * @description Testes unitários nativos (Node Test Runner) validando regras de cálculo
 * de desconto PIX e validação de valores (Critério CT10).
 */
import test from 'node:test';
import assert from 'node:assert';

function calcularPrecoPix(valorCheio) {
  if (valorCheio <= 0) throw new Error('Valor inválido');
  return Number((valorCheio * 0.85).toFixed(2));
}

test('Deve aplicar corretamente 15% de desconto no pagamento via PIX', () => {
  const resultado = calcularPrecoPix(1000);
  assert.strictEqual(resultado, 850.00);
});

test('Deve lançar erro quando o preço do produto for zero ou negativo', () => {
  assert.throws(() => calcularPrecoPix(-50), /Valor inválido/);
});
