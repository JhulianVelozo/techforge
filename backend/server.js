/**
 * @file server.js
 * @description Inicializa o servidor Express, sincroniza o banco SQLite/Sequelize
 * e popula dados iniciais (Seed) exclusivos de hardware e periféricos.
 */
import express from 'express';
import cors from 'cors';
import { sequelize, User, Category, Product } from './models/index.js';
import apiRoutes from './routes/api.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);

async function seedDatabase() {
  const count = await Category.count();
  if (count > 0) return;

  await User.create({
    name: 'Admin TechForge',
    email: 'admin@techforge.com',
    password: '123',
    role: 'admin'
  });

  const catGpu = await Category.create({ name: 'Placas de Vídeo' });
  const catCpu = await Category.create({ name: 'Processadores' });
  const catPeri = await Category.create({ name: 'Periféricos' });
  const catMem = await Category.create({ name: 'Memória & Armazenamento' });

  await Product.bulkCreate([
    {
      name: 'Placa de Vídeo RTX 4070 Super 12GB GDDR6X',
      brand: 'NVIDIA / ASUS',
      price: 4299.90,
      stock: 8,
      specs: '12GB GDDR6X, 192-bit, DLSS 3.5, Ray Tracing',
      imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600',
      categoryId: catGpu.id
    },
    {
      name: 'Processador AMD Ryzen 7 7800X3D',
      brand: 'AMD',
      price: 2799.00,
      stock: 15,
      specs: '8-Core, 16-Threads, Cache 104MB, 5.0GHz Max Boost, AM5',
      imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=600',
      categoryId: catCpu.id
    },
    {
      name: 'Teclado Mecânico Custom RGB Switch Red',
      brand: 'HyperX',
      price: 449.90,
      stock: 25,
      specs: 'ABNT2, Switch Linear Red, Cabo USB-C Removível, Alumínio',
      imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600',
      categoryId: catPeri.id
    },
    {
      name: 'Mouse Gamer Ultraleve Wireless 26K DPI',
      brand: 'Logitech G',
      price: 629.00,
      stock: 18,
      specs: '60g, Sensor HERO 25K, Bateria 70h, Sem Fio Lightspeed',
      imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600',
      categoryId: catPeri.id
    },
    {
      name: 'SSD NVMe M.2 2TB PCIe Gen4 x4',
      brand: 'Kingston Fury',
      price: 899.90,
      stock: 30,
      specs: 'Leitura 7300MB/s, Gravação 7000MB/s, Dissipador Grafeno',
      imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600',
      categoryId: catMem.id
    },
    {
      name: 'Headset Gamer Surround 7.1 Wireless',
      brand: 'Corsair',
      price: 589.90,
      stock: 12,
      specs: 'Drivers 50mm Neodímio, Microfone Omnidirecional, Baixa Latência',
      imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600',
      categoryId: catPeri.id
    }
  ]);
}

sequelize.sync().then(async () => {
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`API TechForge rodando em http://localhost:${PORT}`);
  });
});
