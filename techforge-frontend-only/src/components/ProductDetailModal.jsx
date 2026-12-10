import React, { useEffect } from 'react';
import { ShoppingCart, X } from 'lucide-react';
import { formatBRL, calcularPrecoPix, getDisponibilidade } from '../utils/formatters.js';

export default function ProductDetailModal({ product, onClose, onAddToCart }) {
  useEffect(() => {
    if (!product) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const disp = getDisponibilidade(product.stock);
  const pix = calcularPrecoPix(product.price);
  const economia = Number(product.price) - pix;

  function handleAdd() {
    onAddToCart(product);
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content modal-wide"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="modal-close" onClick={onClose} aria-label="Fechar detalhes">
          <X size={20} />
        </button>

        <div className="product-detail">
          <img src={product.imageUrl} alt={product.name} />

          <div className="product-detail-info">
            <span className="badge">
              {product.Category?.name || 'Hardware'} • {product.brand}
            </span>
            <h3>{product.name}</h3>

            <span className={`avail avail-${disp.key}`}>{disp.label}</span>

            <h4>Especificações</h4>
            <p className="card-specs" style={{ marginBottom: '1rem' }}>{product.specs}</p>

            <span className="price-old">{formatBRL(product.price)}</span>
            <span className="price-pix">{formatBRL(pix)}</span>
            <span className="price-note">
              À vista no PIX — você economiza {formatBRL(economia)}
            </span>

            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={!disp.canBuy}
              onClick={handleAdd}
            >
              <ShoppingCart size={16} /> {disp.canBuy ? 'Adicionar ao carrinho' : 'Produto indisponível'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
