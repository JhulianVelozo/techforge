const RAW_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const BASE_URL = RAW_API_URL.replace(/\/+$/, '');
const API_URL = BASE_URL.endsWith('/api') ? BASE_URL : `${BASE_URL}/api`;

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Erro na requisição com o servidor.');
  }
  return data;
}

export const api = {
  // Produtos & Categorias
  getProducts: () => request('/products'),
  getCategories: () => request('/categories'),
  createProduct: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  resetSeed: () => request('/products/reset-seed', { method: 'POST' }),

  // Autenticação
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),

  // Pedidos
  getUserOrders: (userId) => request(`/orders/user/${userId}`),
  createOrder: (orderData) => request('/orders', { method: 'POST', body: JSON.stringify(orderData) })
};
