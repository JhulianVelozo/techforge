/**
 * @file models/Category.js
 * @description Modelo Sequelize para categorização de hardware e periféricos.
 */
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Category = sequelize.define('Category', {
  name: { type: DataTypes.STRING, allowNull: false, unique: true }
});

export default Category;
