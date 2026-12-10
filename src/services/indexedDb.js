/**
 * @file indexedDb.js
 * @description Banco de dados não relacional (NoSQL) no navegador usando IndexedDB nativo.
 * Armazena documentos JSON nas Object Stores: "products", "users" e "orders".
 * Note que no modelo não relacional, a categoria é embutida diretamente no documento do produto
 * (ex: { categoryId, categoryName, Category: { id, name } }), mantendo compatibilidade total com a UI.
 */

const DB_NAME = 'TechForgeDB';
const DB_VERSION = 1;

export const INITIAL_CATEGORIES = [
  { id: 1, name: 'Placas de Vídeo' },
  { id: 2, name: 'Processadores' },
  { id: 3, name: 'Periféricos' },
  { id: 4, name: 'Memória & Armazenamento' },
  { id: 5, name: 'Placas-Mãe & Fontes' }
];

export const INITIAL_HARDWARE_SEED = [
  {
    name: 'Placa de Vídeo RTX 4070 Super 12GB GDDR6X',
    brand: 'NVIDIA / ASUS',
    categoryId: 1,
    categoryName: 'Placas de Vídeo',
    price: 4299.90,
    stock: 8,
    specs: '12GB GDDR6X, 192-bit, DLSS 3.5, Ray Tracing',
    imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600'
  },
  {
    name: 'Processador AMD Ryzen 7 7800X3D',
    brand: 'AMD',
    categoryId: 2,
    categoryName: 'Processadores',
    price: 2799.00,
    stock: 15,
    specs: '8-Core, 16-Threads, Cache 104MB, 5.0GHz Max Boost, AM5',
    imageUrl: 'https://images.unsplash.com/photo-1555617981-dac3880eac6e?w=600'
  },
  {
    name: 'Teclado Mecânico Custom RGB Switch Red',
    brand: 'HyperX',
    categoryId: 3,
    categoryName: 'Periféricos',
    price: 449.90,
    stock: 25,
    specs: 'ABNT2, Switch Linear Red, Cabo USB-C Removível, Alumínio',
    imageUrl: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=600'
  },
  {
    name: 'Mouse Gamer Ultraleve Wireless 26K DPI',
    brand: 'Logitech G',
    categoryId: 3,
    categoryName: 'Periféricos',
    price: 629.00,
    stock: 18,
    specs: '60g, Sensor HERO 25K, Bateria 70h, Sem Fio Lightspeed',
    imageUrl: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600'
  },
  {
    name: 'SSD NVMe M.2 2TB PCIe Gen4 x4',
    brand: 'Kingston Fury',
    categoryId: 4,
    categoryName: 'Memória & Armazenamento',
    price: 899.90,
    stock: 30,
    specs: 'Leitura 7300MB/s, Gravação 7000MB/s, Dissipador Grafeno',
    imageUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600'
  },
  {
    name: 'Headset Gamer Surround 7.1 Wireless',
    brand: 'Corsair',
    categoryId: 3,
    categoryName: 'Periféricos',
    price: 589.90,
    stock: 12,
    specs: 'Drivers 50mm Neodímio, Microfone Omnidirecional, Baixa Latência',
    imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600'
  }
];

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains('products')) {
        const prodStore = db.createObjectStore('products', { keyPath: 'id', autoIncrement: true });
        prodStore.createIndex('categoryId', 'categoryId', { unique: false });
      }

      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
        userStore.createIndex('email', 'email', { unique: true });
      }

      if (!db.objectStoreNames.contains('orders')) {
        const orderStore = db.createObjectStore('orders', { keyPath: 'id', autoIncrement: true });
        orderStore.createIndex('userId', 'userId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Falha ao abrir IndexedDB.'));
  });
}

function runTx(storeName, mode, callback) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;

        try {
          result = callback(store);
        } catch (err) {
          reject(err);
          return;
        }

        tx.oncomplete = () => {
          db.close();
          resolve(result && result.result !== undefined ? result.result : result);
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error || new Error(`Erro na transação em ${storeName}.`));
        };
      })
  );
}

function getAllFromStore(storeName) {
  return runTx(storeName, 'readonly', (store) => store.getAll());
}

function enrichProductDocument(raw) {
  const catId = Number(raw.categoryId) || 1;
  const catObj = INITIAL_CATEGORIES.find((c) => c.id === catId) || {
    id: catId,
    name: raw.categoryName || 'Hardware'
  };

  return {
    ...raw,
    price: Number(raw.price),
    stock: raw.stock !== undefined && raw.stock !== '' ? Number(raw.stock) : 10,
    categoryId: catObj.id,
    categoryName: catObj.name,
    Category: { id: catObj.id, name: catObj.name }
  };
}

let initPromise = null;

export async function ensureSeeded(forceReset = false) {
  if (initPromise && !forceReset) return initPromise;

  const task = (async () => {
    const users = await getAllFromStore('users');
    if (users.length === 0) {
      await runTx('users', 'readwrite', (store) => {
        store.add({
          name: 'Admin TechForge',
          email: 'admin@techforge.com',
          password: '123',
          role: 'admin',
          createdAt: new Date().toISOString()
        });
      });
    }

    if (forceReset) {
      await runTx('products', 'readwrite', (store) => {
        store.clear();
      });
    }

    const products = await getAllFromStore('products');
    if (products.length === 0) {
      await runTx('products', 'readwrite', (store) => {
        for (const item of INITIAL_HARDWARE_SEED) {
          store.add(
            enrichProductDocument({
              ...item,
              createdAt: new Date().toISOString()
            })
          );
        }
      });
    }
  })();

  if (!forceReset) {
    initPromise = task;
  }
  return task;
}

export const dbService = {
  // Categorias (lista estática no cliente, embutida nos documentos de produto)
  async getCategories() {
    await ensureSeeded();
    return INITIAL_CATEGORIES;
  },

  // Produtos (CRUD NoSQL na Object Store "products")
  async getProducts() {
    await ensureSeeded();
    const list = await getAllFromStore('products');
    return list.map(enrichProductDocument).sort((a, b) => b.id - a.id);
  },

  async createProduct(data) {
    await ensureSeeded();
    const { name, brand, price, stock, specs, imageUrl, categoryId } = data;
    if (!name || !price || !categoryId) {
      throw new Error('Nome, preço e categoria são obrigatórios.');
    }

    const doc = enrichProductDocument({
      name: String(name).trim(),
      brand: String(brand || 'Genérico').trim(),
      price: parseFloat(price),
      stock: Number.isFinite(parseInt(stock, 10)) ? parseInt(stock, 10) : 10,
      specs: String(specs || 'Especificação padrão').trim(),
      imageUrl:
        String(imageUrl || '').trim() ||
        'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600',
      categoryId: parseInt(categoryId, 10),
      createdAt: new Date().toISOString()
    });

    const id = await runTx('products', 'readwrite', (store) => store.add(doc));
    return { ...doc, id };
  },

  async updateProduct(id, data) {
    await ensureSeeded();
    const numId = Number(id);
    const existing = await runTx('products', 'readonly', (store) => store.get(numId));
    if (!existing) {
      throw new Error('Produto não encontrado no IndexedDB.');
    }

    const updatedDoc = enrichProductDocument({
      ...existing,
      ...data,
      id: numId,
      updatedAt: new Date().toISOString()
    });

    await runTx('products', 'readwrite', (store) => store.put(updatedDoc));
    return updatedDoc;
  },

  async deleteProduct(id) {
    await ensureSeeded();
    const numId = Number(id);
    await runTx('products', 'readwrite', (store) => store.delete(numId));
    return { message: 'Produto removido com sucesso.' };
  },

  async resetSeed() {
    await ensureSeeded(true);
    return { message: 'Catálogo inicial restaurado no IndexedDB.' };
  },

  // Autenticação (Object Store "users")
  async register({ name, email, password }) {
    await ensureSeeded();
    if (!name || !email || !password) {
      throw new Error('Preencha todos os campos obrigatórios.');
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const users = await getAllFromStore('users');
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('E-mail já cadastrado.');
    }

    const newUser = {
      name: String(name).trim(),
      email: cleanEmail,
      password: String(password),
      role: 'cliente',
      createdAt: new Date().toISOString()
    };

    const id = await runTx('users', 'readwrite', (store) => store.add(newUser));
    return { id, name: newUser.name, email: newUser.email, role: newUser.role };
  },

  async login({ email, password }) {
    await ensureSeeded();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const users = await getAllFromStore('users');
    const user = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === String(password)
    );
    if (!user) {
      throw new Error('Credenciais inválidas.');
    }
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  },

  // Pedidos (Object Store "orders" com documentos aninhados)
  async getUserOrders(userId) {
    await ensureSeeded();
    const numUserId = Number(userId);
    const allOrders = await getAllFromStore('orders');
    return allOrders
      .filter((o) => Number(o.userId) === numUserId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async createOrder({ userId, total, itemsSummary, items = [] }) {
    await ensureSeeded();
    if (!userId) {
      throw new Error('Faça login para finalizar a compra.');
    }

    const numUserId = Number(userId);
    const userExists = await runTx('users', 'readonly', (store) => store.get(numUserId));
    if (!userExists) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    const orderDoc = {
      userId: numUserId,
      customerName: userExists.name,
      total: Number(total) || 0,
      itemsSummary: itemsSummary || '',
      items,
      status: 'Aprovado',
      createdAt: new Date().toISOString()
    };

    const id = await runTx('orders', 'readwrite', (store) => store.add(orderDoc));
    return { ...orderDoc, id };
  }
};
