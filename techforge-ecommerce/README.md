# TechForge Hardware & Periféricos (React + JSX + PWA + IndexedDB)

E-commerce estilo **KaBuM! / Pichau / MeuPC.net** desenvolvido em **React (JSX)** com **PWA**, **Modo Claro/Escuro**, **Sistema de Cadastro/Login**, **Pedidos vinculados ao Usuário** e persistência local nativa via **IndexedDB** (`TechForgeDB`) com 3 Object Stores (`products`, `users`, `orders`), sem depender de servidores externos ou limites pagos.

## Estrutura do Banco IndexedDB (`TechForgeDB`)

O banco de dados é criado e populado automaticamente no navegador na primeira abertura:
1. **`products`** (Chave primária: `id` autoIncrement, índice `category`) — Catálogo inicial com 6 hardwares e periféricos.
2. **`users`** (Chave primária: `id` autoIncrement, índice único `email`) — Usuário padrão: `admin@techforge.com` / senha `123`.
3. **`orders`** (Chave primária: `id` autoIncrement, índice `userId`) — Pedidos vinculados ao `id` do usuário autenticado.

## Como Executar

1. Instale as dependências:
```bash
npm install
```

2. Rode a aplicação (Frontend + PWA):
```bash
npm run dev
```
Acesse: `http://localhost:5173`

3. Rode os testes unitários (Critério CT10):
```bash
npm test
```

## Como Inspecionar o Banco IndexedDB e o PWA na Apresentação
1. Abra `http://localhost:5173` no **Google Chrome** ou **Microsoft Edge**.
2. Pressione `F12` -> aba **Application** (Aplicativo):
   - No menu lateral **IndexedDB -> TechForgeDB**, é possível mostrar à banca as 3 tabelas (`products`, `users`, `orders`) gravadas e atualizadas em tempo real.
   - No menu **Manifest** e **Service Workers**, é possível demonstrar o PWA instalável.
