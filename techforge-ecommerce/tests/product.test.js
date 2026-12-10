/**
 * @file tests/product.test.js
 * @description Testes unitários executáveis via IDE/Terminal com `npm test` (Critério CT10).
 */
import test from 'node:test';
import assert from 'node:assert';
import { calcularPrecoPix, calcularTotalCarrinhoPix } from '../src/utils/pricing.js';

test('Deve aplicar 15% de desconto no valor à vista no PIX', () => {
  assert.strictEqual(calcularPrecoPix(1000), 850.00);
});

test('Deve calcular corretamente o total do carrinho com desconto PIX', () => {
  const carrinho = [
    { name: 'RTX 4070', price: 4000 },
    { name: 'Mouse Gamer', price: 200 }
  ];
  assert.strictEqual(calcularTotalCarrinhoPix(carrinho), 3570.00);
});

test('Deve lançar erro quando o preço do produto for zero ou negativo', () => {
  assert.throws(() => calcularPrecoPix(-100), /Valor do produto inválido/);
});
