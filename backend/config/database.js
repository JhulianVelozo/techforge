/**
 * @file database.js
 * @description Configuração da conexão com o banco de dados relacional via Sequelize ORM.
 * Utiliza SQLite local para garantir portabilidade imediata sem depender de servidores externos.
 */
import { Sequelize } from 'sequelize';

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite',
  logging: false,
});

export default sequelize;
