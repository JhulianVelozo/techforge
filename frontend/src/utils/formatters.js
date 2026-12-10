export function formatBRL(val) {
  return Number(val).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

export function calcularPrecoPix(valorCheio) {
  return Number((Number(valorCheio) * 0.85).toFixed(2));
}

export function calcularTotalCarrinhoPix(itens) {
  if (!Array.isArray(itens)) return 0;
  return Number(
    itens.reduce((acc, item) => acc + calcularPrecoPix(item.price), 0).toFixed(2)
  );
}
