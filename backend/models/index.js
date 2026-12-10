/**
 * @file models/index.js
 * @description Define os relacionamentos e integridade referencial (Chaves Estrangeiras) entre entidades.
 */
import sequelize from '../config/database.js';
import User from './User.js';
import Category from './Category.js';
import Product from './Product.js';
import Order from './Order.js';

// Relacionamento 1:N -> Uma Categoria possui vários Produtos
Category.hasMany(Product, { foreignKey: 'categoryId', onDelete: 'CASCADE' });
Product.belongsTo(Category, { foreignKey: 'categoryId' });

// Relacionamento 1:N -> Um Usuário possui vários Pedidos
User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId' });

export { sequelize, User, Category, Product, Order };
