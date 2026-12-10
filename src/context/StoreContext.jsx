import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { calcularTotalCarrinhoPix } from '../utils/formatters.js';

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const [cart, setCart] = useState([]);

  const [showCart, setShowCart] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    refreshCatalog();
  }, []);

  useEffect(() => {
    if (user) {
      refreshOrders(user.id);
    } else {
      setOrders([]);
    }
  }, [user]);

  async function refreshCatalog() {
    try {
      setLoading(true);
      const [prodData, catData] = await Promise.all([
        api.getProducts(),
        api.getCategories()
      ]);
      setProducts(prodData);
      setCategories(catData);
    } catch (err) {
      console.error('Erro ao carregar catálogo:', err);
    } finally {
      setLoading(false);
    }
  }

  async function refreshOrders(userId) {
    try {
      const data = await api.getUserOrders(userId);
      setOrders(data);
    } catch (err) {
      console.error('Erro ao carregar pedidos:', err);
    }
  }

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function loginUser(userData) {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
  }

  function logoutUser() {
    setUser(null);
    localStorage.removeItem('user');
  }

  function addToCart(product) {
    setCart((prev) => [...prev, product]);
  }

  function removeFromCart(index) {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function checkout() {
    if (!user) {
      setShowCart(false);
      setShowAuthModal(true);
      throw new Error('Faça login ou cadastre-se para vincular o pedido à sua conta!');
    }

    const total = calcularTotalCarrinhoPix(cart);
    const itemsSummary = cart.map((i) => i.name).join(', ');

    await api.createOrder({ userId: user.id, total, itemsSummary, items: cart });
    setCart([]);
    setShowCart(false);
    await refreshOrders(user.id);
  }

  return (
    <StoreContext.Provider
      value={{
        theme,
        toggleTheme,
        products,
        categories,
        orders,
        loading,
        refreshCatalog,
        search,
        setSearch,
        user,
        loginUser,
        logoutUser,
        cart,
        addToCart,
        removeFromCart,
        checkout,
        showCart,
        setShowCart,
        showAuthModal,
        setShowAuthModal,
        editingProduct,
        setEditingProduct
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
