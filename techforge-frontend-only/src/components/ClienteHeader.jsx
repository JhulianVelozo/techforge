import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cpu, ShoppingCart, Sun, Moon, User, LogOut, PackageCheck, Download
} from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';

// Cabeçalho da visão do cliente: sem atalhos de estoque/CRUD ou qualquer recurso de ADMIN.
export default function ClienteHeader() {
  const {
    theme, toggleTheme, search, setSearch,
    user, logoutUser, orders, cart,
    setShowCart, setShowAuthModal
  } = useStore();

  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  async function handleInstallPWA() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  function handleLogout() {
    logoutUser();
    navigate('/cliente');
  }

  return (
    <header className="header">
      <Link to="/cliente" className="logo" style={{ textDecoration: 'none', color: 'inherit' }}>
        <Cpu size={28} color="#ff6500" />
        TECH<span>FORGE</span>
      </Link>

      <div className="search-bar">
        <input
          type="search"
          aria-label="Buscar produtos"
          placeholder="Busque por RTX, Ryzen, Teclado Mecânico, SSD..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (window.location.pathname !== '/cliente') navigate('/cliente');
          }}
        />
      </div>

      <div className="nav-actions">
        {deferredPrompt && (
          <button className="btn btn-primary" onClick={handleInstallPWA}>
            <Download size={16} /> Instalar App
          </button>
        )}

        <button
          className="btn btn-ghost"
          onClick={toggleTheme}
          title="Alternar Modo Claro/Escuro"
          aria-label="Alternar modo claro ou escuro"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {user ? (
          <>
            <Link to="/cliente/pedidos" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
              <PackageCheck size={16} /> Meus pedidos ({orders.length})
            </Link>
            <button className="btn btn-ghost" onClick={handleLogout} title="Sair">
              <LogOut size={16} /> {user.name.split(' ')[0]}
            </button>
          </>
        ) : (
          <button className="btn btn-ghost" onClick={() => setShowAuthModal(true)}>
            <User size={16} /> Entrar / Cadastrar
          </button>
        )}

        <button
          className="btn btn-primary"
          onClick={() => setShowCart(true)}
          aria-label={`Abrir carrinho com ${cart.length} itens`}
        >
          <ShoppingCart size={18} /> {cart.length}
        </button>
      </div>
    </header>
  );
}
