import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import StorePage from '../pages/StorePage.jsx';
import AdminPage from '../pages/AdminPage.jsx';
import OrdersPage from '../pages/OrdersPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<StorePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
