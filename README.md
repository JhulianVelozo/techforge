# TechForge Hardware & Periféricos (E-commerce Full-Stack + PWA)

Projeto desenvolvido para atender aos critérios técnicos da Avaliação Prática SENAI (Desenvolvimento de Sistemas - Programação de Aplicativos):
- **CT4 / CT6**: Estrutura modular em Node.js/Express e React/JSX.
- **CT5**: Integração com banco de dados relacional via **Sequelize ORM** (SQLite) com chaves estrangeiras e CRUD completo.
- **CT7**: Código documentado com cabeçalhos JSDoc e comentários explicativos.
- **CT8**: Organização de arquivos e controle de versão (inclui `.gitignore`).
- **CT9 / CT10**: Tratamento de exceções e testes unitários automatizados (`npm test`).
- **PWA**: Configurado com `vite-plugin-pwa`, Web App Manifest e Service Worker ativo em modo `dev` e `build`.

## Como Executar

1. Instale todas as dependências na pasta raiz:
```bash
npm run install-all
```

2. Execute o Backend e o Frontend simultaneamente:
```bash
npm run dev
```
- **Frontend (Loja + PWA):** http://localhost:5173
- **Backend (API REST + Sequelize):** http://localhost:3001/api/products
- **Usuário Administrador Padrão:** `admin@techforge.com` | **Senha:** `123`

3. Executar Testes Unitários (Evidência CT10):
```bash
npm test
```

## Como Abrir e Instalar o PWA
1. Acesse `http://localhost:5173` no Google Chrome ou Microsoft Edge.
2. Clique no ícone de instalação na barra de endereços (lado direito) ou no botão **"Instalar App"** no cabeçalho da loja.
3. Para demonstrar à banca técnica, pressione `F12` -> aba **Application** -> verifique **Manifest** e **Service Workers**.
