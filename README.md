# TechForge Hardware & Periféricos

A TechForge é um e-commerce que tem como objetivo facilitar a compra de periféricos e hardware computacionais, deixando algo bem mais intuitivo e com menos coisas para a sua distração e afins.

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

3. Execute os testes unitários (Evidência CT10):
```bash
npm test
```

## Como Inspecionar o Banco IndexedDB e o PWA

1. Abra `http://localhost:5173` no **Google Chrome** ou **Microsoft Edge**.
2. Pressione `F12` e acesse a aba **Application** (Aplicativo):
   - No menu lateral **IndexedDB -> TechForgeDB**, visualize as 3 tabelas (`products`, `users`, `orders`) gravando e atualizando registros em tempo real.
   - No menu **Manifest** e **Service Workers** (ou pelo botão **Instalar App** na barra de endereços), demonstre a instalação do PWA.
