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

// Disponibilidade exibida ao cliente (sem expor quantidades de estoque)
export function getDisponibilidade(stock) {
  const qtd = Number(stock);
  if (!Number.isFinite(qtd)) return { key: 'ok', label: 'Em estoque', canBuy: true };
  if (qtd <= 0) return { key: 'out', label: 'Indisponível', canBuy: false };
  if (qtd <= 5) return { key: 'low', label: 'Últimas unidades', canBuy: true };
  return { key: 'ok', label: 'Em estoque', canBuy: true };
}
