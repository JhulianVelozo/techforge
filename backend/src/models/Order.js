import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define('Order', {
  total: { type: DataTypes.FLOAT, allowNull: false },
  itemsSummary: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: 'Aprovado' }
});

export default Order;
