import express from 'express';
import cors from 'cors';
import { sequelize } from './models/index.js';
import { seedDatabase } from './utils/seed.js';
import apiRoutes from './routes/api.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);

sequelize.sync().then(async () => {
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`API TechForge rodando em http://localhost:${PORT}`);
  });
});
