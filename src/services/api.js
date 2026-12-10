/**
 * @file services/api.js
 * @description Camada de serviço 100% local (Client-Side) comunicando-se diretamente
 * com o banco não relacional IndexedDB (TechForgeDB) no próprio navegador.
 */
import { dbService } from './indexedDb.js';

export const api = {
  // Produtos & Categorias
  getProducts: () => dbService.getProducts(),
  getCategories: () => dbService.getCategories(),
  createProduct: (data) => dbService.createProduct(data),
  updateProduct: (id, data) => dbService.updateProduct(id, data),
  deleteProduct: (id) => dbService.deleteProduct(id),
  resetSeed: () => dbService.resetSeed(),

  // Autenticação
  login: (credentials) => dbService.login(credentials),
  register: (userData) => dbService.register(userData),

  // Pedidos
  getUserOrders: (userId) => dbService.getUserOrders(userId),
  createOrder: (orderData) => dbService.createOrder(orderData)
};
