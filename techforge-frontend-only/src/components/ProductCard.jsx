import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { formatBRL, calcularPrecoPix } from '../utils/formatters.js';

export default function ProductCard({ product, onAddToCart }) {
  return (
    <div className="card">
      <img src={product.imageUrl} alt={product.name} />
      <div className="card-body">
        <span className="badge">
          {product.Category?.name || 'Hardware'} • {product.brand}
        </span>
        <h3 className="card-title">{product.name}</h3>
        <p className="card-specs">{product.specs}</p>

        <span className="price-old">{formatBRL(product.price)}</span>
        <span className="price-pix">{formatBRL(calcularPrecoPix(product.price))}</span>
        <span className="price-note">À vista no PIX (15% OFF)</span>

        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => onAddToCart(product)}
        >
          <ShoppingCart size={16} /> COMPRAR
        </button>
      </div>
    </div>
  );
}
