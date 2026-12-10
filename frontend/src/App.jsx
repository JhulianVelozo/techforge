import React from 'react';
import { StoreProvider } from './context/StoreContext.jsx';
import Header from './components/Header.jsx';
import AppRoutes from './routes/AppRoutes.jsx';
import CartModal from './components/CartModal.jsx';
import AuthModal from './components/AuthModal.jsx';

export default function App() {
  return (
    <StoreProvider>
      <Header />
      <main className="container">
        <AppRoutes />
      </main>
      <CartModal />
      <AuthModal />
    </StoreProvider>
  );
}
