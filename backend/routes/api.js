/**
 * @file routes/api.js
 * @description Rotas RESTful contemplando operações CRUD completas (Create, Read, Update, Delete)
 * para produtos, autenticação/cadastro de usuários e registro de pedidos.
 */
import express from 'express';
import { User, Category, Product, Order } from '../models/index.js';

const router = express.Router();

// --- AUTENTICAÇÃO E CADASTRO DE USUÁRIOS ---
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Preencha todos os campos obrigatórios.' });
    }
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(409).json({ error: 'E-mail já cadastrado.' });

    const user = await User.create({ name, email, password });
    res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno ao cadastrar usuário.', details: err.message });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email, password } });
    if (!user) return res.status(401).json({ error: 'Credenciais inválidas.' });

    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao realizar login.' });
  }
});

// --- CATEGORIAS ---
router.get('/categories', async (req, res) => {
  const categories = await Category.findAll();
  res.json(categories);
});

// --- CRUD DE PRODUTOS (HARDWARE & PERIFÉRICOS) ---
router.get('/products', async (req, res) => {
  try {
    const products = await Product.findAll({ include: Category, order: [['id', 'DESC']] });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
});

router.post('/products', async (req, res) => {
  try {
    const { name, brand, price, stock, specs, imageUrl, categoryId } = req.body;
    if (!name || !price || !categoryId) {
      return res.status(400).json({ error: 'Nome, preço e categoria são obrigatórios.' });
    }
    const product = await Product.create({
      name,
      brand: brand || 'Genérico',
      price: parseFloat(price),
      stock: parseInt(stock) || 10,
      specs: specs || 'Especificação padrão',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500',
      categoryId: parseInt(categoryId)
    });
    const fullProduct = await Product.findByPk(product.id, { include: Category });
    res.status(201).json(fullProduct);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar produto.', details: err.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });

    await product.update(req.body);
    const updated = await Product.findByPk(product.id, { include: Category });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar produto.' });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });

    await product.destroy();
    res.json({ message: 'Produto removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir produto.' });
  }
});

// --- PEDIDOS VINCULADOS AO USUÁRIO ---
router.post('/orders', async (req, res) => {
  try {
    const { userId, total, itemsSummary } = req.body;
    if (!userId) return res.status(401).json({ error: 'Faça login para finalizar a compra.' });

    const order = await Order.create({ userId, total, itemsSummary });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao registrar pedido.' });
  }
});

router.get('/orders/user/:userId', async (req, res) => {
  const orders = await Order.findAll({
    where: { userId: req.params.userId },
    order: [['createdAt', 'DESC']]
  });
  res.json(orders);
});

export default router;
