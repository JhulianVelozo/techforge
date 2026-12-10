import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { formatBRL, calcularPrecoPix, calcularTotalCarrinhoPix } from '../utils/formatters.js';

export default function CartModal() {
  const { showCart, setShowCart, cart, removeFromCart, checkout } = useStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isClienteView = pathname === '/cliente' || pathname.startsWith('/cliente/');

  if (!showCart) return null;

  async function handleFinishOrder() {
    try {
      await checkout();
      alert('Pedido aprovado e salvo no banco de dados!');
      navigate(isClienteView ? '/cliente/pedidos' : '/orders');
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="modal-overlay" onClick={() => setShowCart(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Seu Carrinho ({cart.length} itens)</h3>
        <div style={{ margin: '1rem 0', maxHeight: '260px', overflowY: 'auto' }}>
          {cart.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Seu carrinho está vazio.</p>
          ) : (
            cart.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.65rem',
                  paddingBottom: '0.5rem',
                  borderBottom: '1px solid var(--border)'
                }}
              >
                <span style={{ fontSize: '0.9rem', maxWidth: '65%' }}>{item.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <strong>{formatBRL(calcularPrecoPix(item.price))}</strong>
                  <button
                    className="btn btn-danger"
                    style={{ padding: '0.3rem 0.5rem' }}
                    onClick={() => removeFromCart(idx)}
                    title="Remover item"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={handleFinishOrder}
          >
            Finalizar Compra no PIX ({formatBRL(calcularTotalCarrinhoPix(cart))})
          </button>
        )}
      </div>
    </div>
  );
}
