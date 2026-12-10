import React from 'react';
import { ShoppingCart, Eye } from 'lucide-react';
import { formatBRL, calcularPrecoPix, getDisponibilidade } from '../utils/formatters.js';

export default function ClienteProductCard({ product, onAddToCart, onViewDetails }) {
  const disp = getDisponibilidade(product.stock);

  return (
    <article className="card">
      <img
        src={product.imageUrl}
        alt={product.name}
        loading="lazy"
        onClick={() => onViewDetails(product)}
        style={{ cursor: 'pointer' }}
      />
      <div className="card-body">
        <span className="badge">
          {product.Category?.name || 'Hardware'} • {product.brand}
        </span>
        <h3 className="card-title">{product.name}</h3>
        <p className="card-specs">{product.specs}</p>

        <span className={`avail avail-${disp.key}`}>{disp.label}</span>

        <span className="price-old">{formatBRL(product.price)}</span>
        <span className="price-pix">{formatBRL(calcularPrecoPix(product.price))}</span>
        <span className="price-note">À vista no PIX (15% OFF)</span>

        <div className="card-actions">
          <button className="btn btn-outline" onClick={() => onViewDetails(product)}>
            <Eye size={16} /> Detalhes
          </button>
          <button
            className="btn btn-primary"
            disabled={!disp.canBuy}
            onClick={() => onAddToCart(product)}
          >
            <ShoppingCart size={16} /> {disp.canBuy ? 'Comprar' : 'Esgotado'}
          </button>
        </div>
      </div>
    </article>
  );
}
