import { User, Category, Product } from '../models/index.js';

export const INITIAL_HARDWARE_SEED = [
  {
    name: 'Placa de Vídeo RTX 4070 Super 12GB GDDR6X',
    brand: 'NVIDIA / ASUS',
    categoryName: 'Placas de Vídeo',
    price: 4299.90,
    stock: 8,
    specs: '12GB GDDR6X, 192-bit, DLSS 3.5, Ray Tracing',
    imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600'
  },
  {
    name: 'Processador AMD Ryzen 7 7800X3D',
    brand: 'AMD',
    categoryName: 'Processadores',
    price: 2799.00,
    stock: 15,
    specs: '8-Core, 16-Threads, Cache 104MB, 5.0GHz Max Boost, AM5',
    imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=600'
  },
  {
    name: 'Teclado Mecânico Custom RGB Switch Red',
    brand: 'HyperX',
    categoryName: 'Periféricos',
    price: 449.90,
    stock: 25,
    specs: 'ABNT2, Switch Linear Red, Cabo USB-C Removível, Alumínio',
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600'
  },
  {
    name: 'Mouse Gamer Ultraleve Wireless 26K DPI',
    brand: 'Logitech G',
    categoryName: 'Periféricos',
    price: 629.00,
    stock: 18,
    specs: '60g, Sensor HERO 25K, Bateria 70h, Sem Fio Lightspeed',
    imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600'
  },
  {
    name: 'SSD NVMe M.2 2TB PCIe Gen4 x4',
    brand: 'Kingston Fury',
    categoryName: 'Memória & Armazenamento',
    price: 899.90,
    stock: 30,
    specs: 'Leitura 7300MB/s, Gravação 7000MB/s, Dissipador Grafeno',
    imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600'
  },
  {
    name: 'Headset Gamer Surround 7.1 Wireless',
    brand: 'Corsair',
    categoryName: 'Periféricos',
    price: 589.90,
    stock: 12,
    specs: 'Drivers 50mm Neodímio, Microfone Omnidirecional, Baixa Latência',
    imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600'
  }
];

export async function seedDatabase(forceReset = false) {
  if (forceReset) {
    await Product.destroy({ where: {} });
  }

  const count = await Category.count();
  let categoriesMap = {};

  if (count === 0) {
    await User.findOrCreate({
      where: { email: 'admin@techforge.com' },
      defaults: {
        name: 'Admin TechForge',
        password: '123',
        role: 'admin'
      }
    });

    const catNames = [
      'Placas de Vídeo',
      'Processadores',
      'Periféricos',
      'Memória & Armazenamento',
      'Placas-Mãe & Fontes'
    ];

    for (const name of catNames) {
      const cat = await Category.create({ name });
      categoriesMap[name] = cat.id;
    }
  } else {
    const allCats = await Category.findAll();
    allCats.forEach((c) => {
      categoriesMap[c.name] = c.id;
    });
  }

  const prodCount = await Product.count();
  if (prodCount === 0) {
    const productsToCreate = INITIAL_HARDWARE_SEED.map(({ categoryName, ...rest }) => ({
      ...rest,
      categoryId: categoriesMap[categoryName] || Object.values(categoriesMap)[0]
    }));
    await Product.bulkCreate(productsToCreate);
  }
}
