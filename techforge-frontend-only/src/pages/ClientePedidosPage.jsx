import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { formatBRL } from '../utils/formatters.js';

export default function ClientePedidosPage() {
  const { user, orders } = useStore();

  if (!user) {
    return <Navigate to="/cliente" replace />;
  }

  return (
    <div className="panel-box">
      <h2>Meus Pedidos ({user.name})</h2>
      {orders.length === 0 ? (
        <div style={{ marginTop: '1rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Você ainda não fez nenhum pedido.
          </p>
          <Link to="/cliente" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Ver produtos
          </Link>
        </div>
      ) : (
        orders.map((ord) => (
          <div key={ord.id} style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
            <strong>Pedido #{ord.id}</strong> • Status:{' '}
            <span style={{ color: 'var(--pix-green)' }}>{ord.status}</span>
            <p style={{ fontSize: '0.9rem', margin: '0.3rem 0' }}>Itens: {ord.itemsSummary}</p>
            <strong>Total Pago (PIX): {formatBRL(ord.total)}</strong>
          </div>
        ))
      )}
    </div>
  );
}
