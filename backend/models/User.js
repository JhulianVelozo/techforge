/**
 * @file models/User.js
 * @description Modelo Sequelize da entidade Usuário (sistema de cadastro e autenticação).
 */
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const User = sequelize.define('User', {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('cliente', 'admin'), defaultValue: 'cliente' }
});

export default User;
