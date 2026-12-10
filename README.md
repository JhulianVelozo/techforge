# TechForge Hardware & Periféricos (100% Frontend + IndexedDB)

A TechForge é um e-commerce de periféricos e hardware computacional que roda **100% no navegador**, sem dependência de servidor back-end ou variáveis de ambiente externas (`VITE_API_URL`).

Toda a persistência de dados é feita localmente utilizando **IndexedDB** (`TechForgeDB`), um banco de dados não relacional (NoSQL) embutido no próprio navegador.

## Como Executar

1. Instale as dependências:
```bash
npm install
```

2. Execute a aplicação (Frontend + PWA):
```bash
npm run dev
```
Acesse no navegador: `http://localhost:5173`

## Como Inspecionar o Banco IndexedDB e o PWA

1. Abra `http://localhost:5173` no **Google Chrome**, **Edge** ou **Firefox**.
2. Pressione `F12` e acesse a aba **Application** (ou **Armazenamento**):
   - No menu lateral **IndexedDB -> TechForgeDB**, visualize as 3 *Object Stores* (`products`, `users`, `orders`) gravando e atualizando documentos JSON em tempo real.
   - Credencial de administrador pré-cadastrada no seed: `admin@techforge.com` / senha: `123`.

## Deploy na Vercel

Como o projeto agora é puramente estático/SPA, basta apontar o repositório na Vercel (sem configurar `VITE_API_URL` ou back-end). O arquivo `vercel.json` já está configurado para gerenciar as rotas do React Router (`/`, `/cliente`, `/admin`, `/orders`).
