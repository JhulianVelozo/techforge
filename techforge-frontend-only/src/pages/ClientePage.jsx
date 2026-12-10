import React, { useMemo, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import ClienteProductCard from '../components/ClienteProductCard.jsx';
import ProductDetailModal from '../components/ProductDetailModal.jsx';

const SORT_OPTIONS = [
  { value: 'recentes', label: 'Mais recentes' },
  { value: 'menor', label: 'Menor preço' },
  { value: 'maior', label: 'Maior preço' },
  { value: 'nome', label: 'Nome (A–Z)' }
];

// Visão do cliente: apenas navegação, busca, detalhes e compra.
// Não há cadastro/edição/exclusão de produtos nem controle de estoque aqui (isso é do ADMIN).
export default function ClientePage() {
  const { products, categories, search, setSearch, loading, addToCart } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('recentes');
  const [detailProduct, setDetailProduct] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = products.filter((p) => {
      const matchCat = selectedCategory === 'ALL' || p.categoryId === Number(selectedCategory);
      const matchSearch =
        p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });

    const sorted = [...filtered];
    if (sortBy === 'menor') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'maior') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'nome') sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    return sorted;
  }, [products, selectedCategory, search, sortBy]);

  function handleAddToCart(product) {
    addToCart(product);
    setToast(`${product.name} foi adicionado ao carrinho.`);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2500);
  }

  function clearFilters() {
    setSelectedCategory('ALL');
    setSearch('');
  }

  return (
    <>
      <section className="hero-cliente">
        <h1>Hardware e periféricos com 15% de desconto no PIX</h1>
        <p>Escolha sua peça, compare as especificações e finalize em poucos cliques.</p>
      </section>

      <div className="categories-bar" role="tablist" aria-label="Categorias">
        <button
          role="tab"
          aria-selected={selectedCategory === 'ALL'}
          className={`cat-pill ${selectedCategory === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('ALL')}
        >
          Todos os Hardwares
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            role="tab"
            aria-selected={Number(selectedCategory) === cat.id}
            className={`cat-pill ${Number(selectedCategory) === cat.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <span className="toolbar-count">
          {loading ? 'Carregando…' : `${visibleProducts.length} produto(s) encontrado(s)`}
        </span>
        <label className="toolbar-sort">
          Ordenar por
          <select
            className="input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? (
        <p>Carregando catálogo...</p>
      ) : visibleProducts.length === 0 ? (
        <div className="panel-box empty-state">
          <p>Nenhum produto encontrado para esta busca.</p>
          <button className="btn btn-primary" onClick={clearFilters}>Limpar filtros</button>
        </div>
      ) : (
        <div className="products-grid">
          {visibleProducts.map((prod) => (
            <ClienteProductCard
              key={prod.id}
              product={prod}
              onAddToCart={handleAddToCart}
              onViewDetails={setDetailProduct}
            />
          ))}
        </div>
      )}

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}
