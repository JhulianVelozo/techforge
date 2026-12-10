/**
 * @file App.jsx
 * @description Interface principal do e-commerce TechForge (estilo KaBuM! / Pichau / MeuPC.net).
 * Conectado ao IndexedDB nativo (TechForgeDB) com 3 Object Stores ('products', 'users', 'orders'),
 * CRUD completo, cadastro/autenticação de usuários, pedidos relacionados, PWA e Dark/Light Mode.
 */
import React, { useEffect, useState } from 'react';
import {
  Cpu, ShoppingCart, Sun, Moon, User, LogOut,
  PlusCircle, Trash2, Edit3, PackageCheck, Download, Database, RotateCcw
} from 'lucide-react';
import {
  ProductService,
  UserService,
  OrderService,
  initAndSeedDatabase,
  resetDatabaseToSeed
} from './services/indexedDbService.js';
import { calcularPrecoPix, calcularTotalCarrinhoPix } from './utils/pricing.js';

const HARDWARE_CATEGORIES = [
  'Placas de Vídeo',
  'Processadores',
  'Periféricos',
  'Memória & Armazenamento',
  'Placas-Mãe & Fontes'
];

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState([]);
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
    name: '',
    brand: '',
    category: HARDWARE_CATEGORIES[0],
    price: '',
    stock: 10,
    specs: '',
    imageUrl: ''
  });

  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    async function bootstrap() {
      try {
        setLoading(true);
        await initAndSeedDatabase();
        await loadProducts();
      } catch (err) {
        console.error('Erro ao inicializar IndexedDB:', err);
      } finally {
        setLoading(false);
      }
    }
    bootstrap();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  useEffect(() => {
    if (user) {
      loadUserOrders(user.id);
    }
  }, [user]);

  async function loadProducts() {
    const data = await ProductService.getAll();
    setProducts(Array.isArray(data) ? data : []);
  }

  async function loadUserOrders(userId) {
    const data = await OrderService.getByUser(userId);
    setOrders(data);
  }

  async function handleResetSeed() {
    if (!confirm('Restaurar os 6 produtos iniciais de hardware/periféricos no IndexedDB?')) return;
    await resetDatabaseToSeed();
    await loadProducts();
    alert('Catálogo inicial restaurado no IndexedDB (TechForgeDB)!');
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();
    try {
      const userData = isRegister
        ? await UserService.register(authForm)
        : await UserService.login(authForm);

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      setShowAuthModal(false);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      alert(err.message);
    }
  }

  function handleLogout() {
    setUser(null);
    localStorage.removeItem('user');
    setActiveTab('store');
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await ProductService.update(editingId, prodForm);
        alert('Hardware atualizado no IndexedDB!');
      } else {
        await ProductService.create(prodForm);
        alert('Hardware cadastrado no IndexedDB!');
      }
      setEditingId(null);
      setProdForm({
        name: '',
        brand: '',
        category: HARDWARE_CATEGORIES[0],
        price: '',
        stock: 10,
        specs: '',
        imageUrl: ''
      });
      await loadProducts();
    } catch (err) {
      alert(err.message);
    }
  }

  function handleEditClick(prod) {
    setEditingId(prod.id);
    setProdForm({
      name: prod.name,
      brand: prod.brand,
      category: prod.category,
      price: prod.price,
      stock: prod.stock,
      specs: prod.specs,
      imageUrl: prod.imageUrl
    });
    setActiveTab('admin');
  }

  async function handleDeleteProduct(id) {
    if (!confirm('Deseja excluir este item do banco IndexedDB?')) return;
    try {
      await ProductService.remove(id);
      await loadProducts();
    } catch (err) {
      alert(err.message);
    }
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
    try {
      const total = calcularTotalCarrinhoPix(cart);
      const itemsSummary = cart.map((i) => i.name).join(', ');

      await OrderService.create({
        userId: user.id,
        userName: user.name,
        total,
        itemsSummary
      });

      setCart([]);
      setShowCart(false);
      await loadUserOrders(user.id);
      setActiveTab('orders');
      alert('Pedido registrado e vinculado ao seu usuário no IndexedDB!');
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleInstallPWA() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchSearch =
      (p.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.brand || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const formatBRL = (val) =>
    Number(val).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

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

          <span
            className="btn btn-ghost"
            style={{ cursor: 'default' }}
            title="Banco de dados local IndexedDB ativo (F12 -> Application -> IndexedDB)"
          >
            <Database size={16} color="#22c55e" /> IndexedDB Ativo
          </span>

          <button
            className="btn btn-ghost"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Alternar Modo Claro / Modo Escuro"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button className="btn btn-ghost" onClick={() => setActiveTab('admin')}>
            Estoque (CRUD)
          </button>

          {user ? (
            <>
              <button className="btn btn-ghost" onClick={() => setActiveTab('orders')}>
                <PackageCheck size={16} /> Pedidos ({orders.length})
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
              {HARDWARE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <p>Carregando catálogo do IndexedDB...</p>
            ) : (
              <div className="products-grid">
                {filteredProducts.map((prod) => (
                  <div className="card" key={prod.id}>
                    <img src={prod.imageUrl} alt={prod.name} />
                    <div className="card-body">
                      <span className="badge">
                        {prod.category} • {prod.brand}
                      </span>
                      <h3 className="card-title">{prod.name}</h3>
                      <p className="card-specs">{prod.specs}</p>

                      <span className="price-old">{formatBRL(prod.price)}</span>
                      <span className="price-pix">{formatBRL(calcularPrecoPix(Number(prod.price)))}</span>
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
            )}
          </>
        )}

        {activeTab === 'admin' && (
          <div className="panel-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2>{editingId ? 'Editar Hardware / Periférico' : 'Cadastrar Novo Hardware / Periférico'}</h2>
              <button className="btn btn-primary" onClick={handleResetSeed}>
                <RotateCcw size={16} /> Restaurar Catálogo Inicial
              </button>
            </div>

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
                value={prodForm.category}
                onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
              >
                {HARDWARE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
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
                <PlusCircle size={16} /> {editingId ? 'Salvar Alterações' : 'Cadastrar no IndexedDB'}
              </button>
            </form>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Catálogo no IndexedDB ({products.length} itens)</h3>
            {products.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.75rem', borderBottom: '1px solid var(--border)'
                }}
              >
                <div>
                  <strong>{p.name}</strong> — {formatBRL(p.price)} ({p.category})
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
                    <strong>{formatBRL(calcularPrecoPix(Number(item.price)))}</strong>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleCheckout}>
                Finalizar Compra no PIX ({formatBRL(calcularTotalCarrinhoPix(cart))})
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
                {isRegister ? 'Cadastrar no IndexedDB' : 'Entrar'}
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
