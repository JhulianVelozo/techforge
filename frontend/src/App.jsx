import React from 'react';
import { useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext.jsx';
import Header from './components/Header.jsx';
import ClienteHeader from './components/ClienteHeader.jsx';
import AppRoutes from './routes/AppRoutes.jsx';
import CartModal from './components/CartModal.jsx';
import AuthModal from './components/AuthModal.jsx';

export default function App() {
  const { pathname } = useLocation();
  const isClienteView = pathname === '/cliente' || pathname.startsWith('/cliente/');

  return (
    <StoreProvider>
      {isClienteView ? <ClienteHeader /> : <Header />}
      <main className="container">
        <AppRoutes />
      </main>
      <CartModal />
      <AuthModal />
    </StoreProvider>
  );
}
