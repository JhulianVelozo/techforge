import { Order, User } from '../models/index.js';

export async function createOrder(req, res) {
  try {
    const { userId, total, itemsSummary } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Faça login para finalizar a compra.' });
    }

    // Verifica se o usuário do localStorage ainda existe no banco SQLite
    const userExists = await User.findByPk(userId);
    if (!userExists) {
      return res.status(401).json({ error: 'Sessão expirada. Faça login novamente.' });
    }

    const order = await Order.create({
      userId: Number(userId),
      total: Number(total) || 0,
      itemsSummary: itemsSummary || ''
    });

    return res.status(201).json(order);
  } catch (err) {
    console.error('Erro detalhado ao criar pedido:', err);
    return res.status(500).json({ error: err.message || 'Erro ao registrar pedido.' });
  }
}

export async function getUserOrders(req, res) {
  try {
    const orders = await Order.findAll({
      where: { userId: req.params.userId },
      order: [['createdAt', 'DESC']]
    });
    return res.json(orders);
  } catch (err) {
    console.error('Erro detalhado ao buscar pedidos:', err);
    return res.status(500).json({ error: 'Erro ao buscar pedidos.' });
  }
}