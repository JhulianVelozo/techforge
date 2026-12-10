import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import StorePage from '../pages/StorePage.jsx';
import AdminPage from '../pages/AdminPage.jsx';
import OrdersPage from '../pages/OrdersPage.jsx';
import ClientePage from '../pages/ClientePage.jsx';
import ClientePedidosPage from '../pages/ClientePedidosPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StorePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/orders" element={<OrdersPage />} />

      {/* Visão do cliente (sem recursos de ADMIN) */}
      <Route path="/cliente" element={<ClientePage />} />
      <Route path="/cliente/pedidos" element={<ClientePedidosPage />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
