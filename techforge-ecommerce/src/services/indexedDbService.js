/**
 * @file services/indexedDbService.js
 * @description Camada de persistência completa utilizando IndexedDB nativo do navegador (TechForgeDB).
 * Cria 3 Object Stores ('products', 'users', 'orders'), realiza Seed automático na primeira execução,
 * fornece CRUD completo de produtos, cadastro/autenticação de usuários e pedidos vinculados (userId).
 */

const DB_NAME = 'TechForgeDB';
const DB_VERSION = 1;

export const INITIAL_HARDWARE_SEED = [
  {
    name: 'Placa de Vídeo RTX 4070 Super 12GB GDDR6X',
    brand: 'NVIDIA / ASUS',
    category: 'Placas de Vídeo',
    price: 4299.90,
    stock: 8,
    specs: '12GB GDDR6X, 192-bit, DLSS 3.5, Ray Tracing',
    imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600'
  },
  {
    name: 'Processador AMD Ryzen 7 7800X3D',
    brand: 'AMD',
    category: 'Processadores',
    price: 2799.00,
    stock: 15,
    specs: '8-Core, 16-Threads, Cache 104MB, 5.0GHz Max Boost, AM5',
    imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=600'
  },
  {
    name: 'Teclado Mecânico Custom RGB Switch Red',
    brand: 'HyperX',
    category: 'Periféricos',
    price: 449.90,
    stock: 25,
    specs: 'ABNT2, Switch Linear Red, Cabo USB-C Removível, Alumínio',
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600'
  },
  {
    name: 'Mouse Gamer Ultraleve Wireless 26K DPI',
    brand: 'Logitech G',
    category: 'Periféricos',
    price: 629.00,
    stock: 18,
    specs: '60g, Sensor HERO 25K, Bateria 70h, Sem Fio Lightspeed',
    imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600'
  },
  {
    name: 'SSD NVMe M.2 2TB PCIe Gen4 x4',
    brand: 'Kingston Fury',
    category: 'Memória & Armazenamento',
    price: 899.90,
    stock: 30,
    specs: 'Leitura 7300MB/s, Gravação 7000MB/s, Dissipador Grafeno',
    imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600'
  },
  {
    name: 'Headset Gamer Surround 7.1 Wireless',
    brand: 'Corsair',
    category: 'Periféricos',
    price: 589.90,
    stock: 12,
    specs: 'Drivers 50mm Neodímio, Microfone Omnidirecional, Baixa Latência',
    imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600'
  }
];

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Tabela 1: Produtos (Hardware & Periféricos)
      if (!db.objectStoreNames.contains('products')) {
        const prodStore = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
        prodStore.createIndex('category', 'category', { unique: false });
      }

      // Tabela 2: Usuários
      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
        userStore.createIndex('email', 'email', { unique: true });
      }

      // Tabela 3: Pedidos (Relacionada ao usuário pelo índice userId)
      if (!db.objectStoreNames.contains('orders')) {
        const orderStore = db.createObjectStore('orders', { keyPath: 'id', autoIncrement: true });
        orderStore.createIndex('userId', 'userId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function txPromise(storeName, mode, callback) {
  return openDatabase().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = callback(store);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      })
  );
}

// Popula o banco automaticamente caso esteja vazio na primeira execução
export async function initAndSeedDatabase() {
  const existingProducts = await ProductService.getAll();
  if (existingProducts.length === 0) {
    for (const item of INITIAL_HARDWARE_SEED) {
      await ProductService.create(item);
    }
  }

  const existingUsers = await UserService.getAll();
  if (!existingUsers.some((u) => u.email === 'admin@techforge.com')) {
    await txPromise('users', 'readwrite', (store) =>
      store.add({
        name: 'Admin TechForge',
        email: 'admin@techforge.com',
        password: '123',
        role: 'admin'
      })
    );
  }
}

// Resetar banco para os dados iniciais de demonstração
export async function resetDatabaseToSeed() {
  await txPromise('products', 'readwrite', (store) => store.clear());
  await initAndSeedDatabase();
}

// --- CRUD DE PRODUTOS (HARDWARE & PERIFÉRICOS) ---
export const ProductService = {
  getAll: () => txPromise('products', 'readonly', (store) => store.getAll()),

  create: (data) =>
    txPromise('products', 'readwrite', (store) =>
      store.add({
        name: data.name,
        brand: data.brand,
        category: data.category,
        price: Number(data.price),
        stock: Number(data.stock || 10),
        specs: data.specs,
        imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600'
      })
    ),

  update: (id, data) =>
    txPromise('products', 'readwrite', (store) =>
      store.put({
        id: Number(id),
        name: data.name,
        brand: data.brand,
        category: data.category,
        price: Number(data.price),
        stock: Number(data.stock || 10),
        specs: data.specs,
        imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600'
      })
    ),

  remove: (id) => txPromise('products', 'readwrite', (store) => store.delete(Number(id)))
};

// --- SISTEMA DE CADASTRO E AUTENTICAÇÃO DE USUÁRIOS ---
export const UserService = {
  getAll: () => txPromise('users', 'readonly', (store) => store.getAll()),

  register: async ({ name, email, password }) => {
    const users = await UserService.getAll();
    const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error('Este e-mail já está cadastrado no sistema.');
    }
    const newId = await txPromise('users', 'readwrite', (store) =>
      store.add({ name, email, password, role: 'cliente' })
    );
    return { id: newId, name, email, role: 'cliente' };
  },

  login: async ({ email, password }) => {
    const users = await UserService.getAll();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) {
      throw new Error('E-mail ou senha inválidos.');
    }
    return found;
  }
};

// --- PEDIDOS RELACIONADOS AO USUÁRIO (ÍNDICE userId) ---
export const OrderService = {
  getByUser: async (userId) => {
    const orders = await txPromise('orders', 'readonly', (store) => store.getAll());
    return orders.filter((o) => Number(o.userId) === Number(userId));
  },

  create: async ({ userId, userName, total, itemsSummary }) => {
    const newId = await txPromise('orders', 'readwrite', (store) =>
      store.add({
        userId: Number(userId),
        userName,
        total: Number(total.toFixed(2)),
        itemsSummary,
        status: 'Aprovado',
        createdAt: new Date().toISOString()
      })
    );
    return newId;
  }
};
