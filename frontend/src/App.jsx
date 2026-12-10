/**
 * @file App.jsx
 * @description Interface principal do e-commerce TechForge.
 * Integra catálogo dinâmico, carrinho de compras, autenticação vinculada ao banco,
 * histórico de pedidos do usuário, painel administrativo CRUD e alternância Dark/Light Mode.
 */
import React, { useEffect, useState } from 'react';
import {
  Cpu, ShoppingCart, Sun, Moon, User, LogOut,
  PlusCircle, Trash2, Edit3, PackageCheck, Download
} from 'lucide-react';

const API_URL = 'http://localhost:3001/api';

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('store');

  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });

  const [editingId, setEditingId] = useState(null);
  const [prodForm, setProdForm] = useState({
    name: '', brand: '', price: '', stock: 10, specs: '', imageUrl: '', categoryId: ''
  });

  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    fetchData();
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  useEffect(() => {
    if (user) fetchUserOrders(user.id);
  }, [user]);

  async function fetchData() {
    const [prodRes, catRes] = await Promise.all([
      fetch(`${API_URL}/products`),
      fetch(`${API_URL}/categories`)
    ]);
    const prodData = await prodRes.json();
    const catData = await catRes.json();
    setProducts(prodData);
    setCategories(catData);
    if (catData.length > 0 && !prodForm.categoryId) {
      setProdForm((prev) => ({ ...prev, categoryId: catData[0].id }));
    }
  }

  async function fetchUserOrders(userId) {
    const res = await fetch(`${API_URL}/orders/user/${userId}`);
    if (res.ok) setOrders(await res.json());
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    const endpoint = isRegister ? '/auth/register' : '/auth/login';
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(authForm)
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error || 'Erro na autenticação');

    setUser(data);
    localStorage.setItem('user', JSON.stringify(data));
    setShowAuthModal(false);
    setAuthForm({ name: '', email: '', password: '' });
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem('user');
    setActiveTab('store');
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/products/${editingId}` : `${API_URL}/products`;

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prodForm)
    });

    if (res.ok) {
      setEditingId(null);
      setProdForm({
        name: '', brand: '', price: '', stock: 10, specs: '',
        imageUrl: '', categoryId: categories[0]?.id || ''
      });
      fetchData();
      alert(editingId ? 'Hardware atualizado!' : 'Hardware cadastrado com sucesso!');
    }
  }

  function handleEditClick(prod) {
    setEditingId(prod.id);
    setProdForm({
      name: prod.name,
      brand: prod.brand,
      price: prod.price,
      stock: prod.stock,
      specs: prod.specs,
      imageUrl: prod.imageUrl,
      categoryId: prod.categoryId
    });
    setActiveTab('admin');
  }

  async function handleDeleteProduct(id) {
    if (!confirm('Deseja realmente excluir este item do catálogo?')) return;
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    fetchData();
  }

  function addToCart(product) {
    setCart((prev) => [...prev, product]);
  }

  async function handleCheckout() {
    if (!user) {
      setShowCart(false);
      setShowAuthModal(true);
      return alert('Faça login ou cadastre-se para vincular o pedido à sua conta!');
    }
    const total = cart.reduce((acc, item) => acc + item.price * 0.85, 0);
    const itemsSummary = cart.map((i) => i.name).join(', ');

    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, total, itemsSummary })
    });

    if (res.ok) {
      setCart([]);
      setShowCart(false);
      fetchUserOrders(user.id);
      setActiveTab('orders');
      alert('Pedido aprovado e salvo no banco de dados!');
    }
  }

  async function handleInstallPWA() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.categoryId === Number(selectedCategory);
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const formatBRL = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div>
      <header className="header">
        <div className="logo" onClick={() => setActiveTab('store')}>
          <Cpu size={28} color="#ff6500" />
          TECH<span>FORGE</span>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Busque por RTX, Ryzen, Teclado Mecânico, SSD..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Alternar Modo Claro/Escuro"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button className="btn btn-ghost" onClick={() => setActiveTab('admin')}>
            Gerenciar Estoque (CRUD)
          </button>

          {user ? (
            <>
              <button className="btn btn-ghost" onClick={() => setActiveTab('orders')}>
                <PackageCheck size={16} /> Meus Pedidos ({orders.length})
              </button>
              <button className="btn btn-ghost" onClick={handleLogout} title="Sair">
                <LogOut size={16} /> {user.name.split(' ')[0]}
              </button>
            </>
          ) : (
            <button className="btn btn-ghost" onClick={() => setShowAuthModal(true)}>
              <User size={16} /> Entrar / Cadastrar
            </button>
          )}

          <button className="btn btn-primary" onClick={() => setShowCart(true)}>
            <ShoppingCart size={18} /> {cart.length}
          </button>
        </div>
      </header>

      <main className="container">
        {activeTab === 'store' && (
          <>
            <div className="categories-bar">
              <button
                className={`cat-pill ${selectedCategory === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('ALL')}
              >
                Todos os Hardwares
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`cat-pill ${Number(selectedCategory) === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="products-grid">
              {filteredProducts.map((prod) => (
                <div className="card" key={prod.id}>
                  <img src={prod.imageUrl} alt={prod.name} />
                  <div className="card-body">
                    <span className="badge">
                      {prod.Category?.name} • {prod.brand}
                    </span>
                    <h3 className="card-title">{prod.name}</h3>
                    <p className="card-specs">{prod.specs}</p>

                    <span className="price-old">{formatBRL(prod.price)}</span>
                    <span className="price-pix">{formatBRL(prod.price * 0.85)}</span>
                    <span className="price-note">À vista no PIX (15% OFF)</span>

                    <button
                      className="btn btn-primary"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => addToCart(prod)}
                    >
                      <ShoppingCart size={16} /> COMPRAR
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'admin' && (
          <div className="panel-box">
            <h2>{editingId ? 'Editar Hardware / Periférico' : 'Cadastrar Novo Hardware / Periférico'}</h2>
            <form onSubmit={handleSaveProduct} className="form-grid">
              <input
                className="input"
                placeholder="Nome do Produto (ex: RTX 4080)"
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                required
              />
              <input
                className="input"
                placeholder="Marca (ex: ASUS, Corsair)"
                value={prodForm.brand}
                onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                required
              />
              <input
                className="input"
                type="number"
                step="0.01"
                placeholder="Preço Cheio (R$)"
                value={prodForm.price}
                onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                required
              />
              <select
                className="input"
                value={prodForm.categoryId}
                onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input
                className="input"
                placeholder="Especificações Técnicas"
                value={prodForm.specs}
                onChange={(e) => setProdForm({ ...prodForm, specs: e.target.value })}
                required
              />
              <input
                className="input"
                placeholder="URL da Imagem"
                value={prodForm.imageUrl}
                onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
              />
              <button type="submit" className="btn btn-primary">
                <PlusCircle size={16} /> {editingId ? 'Salvar Alterações' : 'Cadastrar Item'}
              </button>
            </form>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Catálogo no Banco de Dados (Sequelize)</h3>
            {products.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.75rem', borderBottom: '1px solid var(--border)'
                }}
              >
                <div>
                  <strong>{p.name}</strong> — {formatBRL(p.price)} ({p.Category?.name})
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-ghost" style={{ color: 'var(--text-main)' }} onClick={() => handleEditClick(p)}>
                    <Edit3 size={16} /> Editar
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDeleteProduct(p.id)}>
                    <Trash2 size={16} /> Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="panel-box">
            <h2>Meus Pedidos ({user?.name})</h2>
            {orders.length === 0 ? (
              <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Nenhum pedido realizado ainda.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} style={{ padding: '1rem 0', borderBottom: '1px solid var(--border)' }}>
                  <strong>Pedido #{ord.id}</strong> • Status: <span style={{ color: 'var(--pix-green)' }}>{ord.status}</span>
                  <p style={{ fontSize: '0.9rem', margin: '0.3rem 0' }}>Itens: {ord.itemsSummary}</p>
                  <strong>Total Pago (PIX): {formatBRL(ord.total)}</strong>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {showCart && (
        <div className="modal-overlay" onClick={() => setShowCart(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Seu Carrinho ({cart.length} itens)</h3>
            <div style={{ margin: '1rem 0', maxHeight: '250px', overflowY: 'auto' }}>
              {cart.length === 0 ? (
                <p>Carrinho vazio.</p>
              ) : (
                cart.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>{item.name}</span>
                    <strong>{formatBRL(item.price * 0.85)}</strong>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleCheckout}>
                Finalizar Compra no PIX
              </button>
            )}
          </div>
        </div>
      )}

      {showAuthModal && (
        <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{isRegister ? 'Criar Conta TechForge' : 'Acessar Conta'}</h3>
            <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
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
                placeholder="E-mail (ex: admin@techforge.com)"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                required
              />
              <input
                className="input"
                type="password"
                placeholder="Senha (padrão admin: 123)"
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
      )}
    </div>
  );
}
