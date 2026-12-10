import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';
import { api } from '../services/api.js';

export default function AuthModal() {
  const { showAuthModal, setShowAuthModal, loginUser } = useStore();
  const { pathname } = useLocation();
  const isClienteView = pathname === '/cliente' || pathname.startsWith('/cliente/');
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });

  if (!showAuthModal) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const userData = isRegister
        ? await api.register(authForm)
        : await api.login(authForm);

      loginUser(userData);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>{isRegister ? 'Criar Conta TechForge' : 'Acessar Conta'}</h3>
        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}
        >
          {isRegister && (
            <input
              className="input"
              placeholder="Nome completo"
              value={authForm.name}
              onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              required
            />
          )}
          <input
            className="input"
            type="email"
            placeholder={isClienteView ? 'Seu e-mail' : 'E-mail (ex: admin@techforge.com)'}
            value={authForm.email}
            onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            required
          />
          <input
            className="input"
            type="password"
            placeholder={isClienteView ? 'Sua senha' : 'Senha (padrão admin: 123)'}
            value={authForm.password}
            onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            required
          />
          <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }}>
            {isRegister ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>
        <p
          style={{ marginTop: '1rem', fontSize: '0.85rem', cursor: 'pointer', color: 'var(--accent)' }}
          onClick={() => setIsRegister(!isRegister)}
        >
          {isRegister ? 'Já tem conta? Faça login' : 'Não tem conta? Cadastre-se aqui'}
        </p>
      </div>
    </div>
  );
}
