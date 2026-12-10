/**
 * @file utils/pricing.js
 * @description Funções puras de cálculo comercial (desconto PIX e totalização do carrinho),
 * isoladas para facilitar testes unitários (Critério CT10).
 */

export function calcularPrecoPix(valorCheio) {
  if (typeof valorCheio !== 'number' || valorCheio <= 0) {
    throw new Error('Valor do produto inválido');
  }
  return Number((valorCheio * 0.85).toFixed(2));
}

export function calcularTotalCarrinhoPix(itens) {
  if (!Array.isArray(itens)) return 0;
  return Number(
    itens.reduce((acc, item) => acc + calcularPrecoPix(Number(item.price)), 0).toFixed(2)
  );
}
