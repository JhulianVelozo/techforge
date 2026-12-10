import { Category, Product } from '../models/index.js';
import { seedDatabase } from '../utils/seed.js';

export async function getCategories(req, res) {
  try {
    const categories = await Category.findAll();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar categorias.' });
  }
}

export async function getAllProducts(req, res) {
  try {
    const products = await Product.findAll({ include: Category, order: [['id', 'DESC']] });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao buscar produtos.' });
  }
}

export async function createProduct(req, res) {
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
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600',
      categoryId: parseInt(categoryId)
    });
    const fullProduct = await Product.findByPk(product.id, { include: Category });
    res.status(201).json(fullProduct);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao criar produto.', details: err.message });
  }
}

export async function updateProduct(req, res) {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });

    await product.update(req.body);
    const updated = await Product.findByPk(product.id, { include: Category });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Erro ao atualizar produto.' });
  }
}

export async function deleteProduct(req, res) {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ error: 'Produto não encontrado.' });

    await product.destroy();
    res.json({ message: 'Produto removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao excluir produto.' });
  }
}

export async function resetSeed(req, res) {
  try {
    await seedDatabase(true);
    res.json({ message: 'Catálogo inicial restaurado com sucesso.' });
  } catch (err) {
    res.status(500).json({ error: 'Erro ao restaurar catálogo.' });
  }
}
