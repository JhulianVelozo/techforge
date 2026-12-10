import express from 'express';
import { register, login } from '../controllers/authController.js';
import {
  getCategories,
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  resetSeed
} from '../controllers/productController.js';
import { createOrder, getUserOrders } from '../controllers/orderController.js';

const router = express.Router();

// Autenticação
router.post('/auth/register', register);
router.post('/auth/login', login);

// Categorias e Produtos (CRUD + Seed Reset)
router.get('/categories', getCategories);
router.get('/products', getAllProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.post('/products/reset-seed', resetSeed);

// Pedidos
router.post('/orders', createOrder);
router.get('/orders/user/:userId', getUserOrders);

export default router;
