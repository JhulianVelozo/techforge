import React, { useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function StorePage() {
  const { products, categories, search, loading, addToCart } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.categoryId === Number(selectedCategory);
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <>
      <div className="categories-bar">
        <button
          className={`cat-pill ${selectedCategory === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('ALL')}
        >
          Todos os Hardwares
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`cat-pill ${Number(selectedCategory) === cat.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Carregando catálogo...</p>
      ) : filteredProducts.length === 0 ? (
        <p style={{ color: 'var(--text-muted)' }}>Nenhum hardware encontrado para este filtro.</p>
      ) : (
        <div className="products-grid">
          {filteredProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} onAddToCart={addToCart} />
          ))}
        </div>
      )}
    </>
  );
}
