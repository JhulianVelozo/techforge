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
