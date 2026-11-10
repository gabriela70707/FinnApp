arquitetura utilizada: Layered Architecture

## Monorepo

finnapp/
├── apps/
│   ├── web/                # Next.js App Router (Frontend)
│   └── api/                # Node.js + Express (Backend)
├── packages/
│   ├── shared/             # Tipos TypeScript, Schemas Zod e utilitários comuns
│   └── config/             # Configurações compartilhadas (TypeScript, ESLint, Tailwind)
├── package.json
├── pnpm-workspace.yaml

## BackEnd

apps/api/
├── src/
│   ├── config/             # Configurações (conexão com Supabase, variáveis de ambiente)
│   ├── controllers/        # Camada de Apresentação: recebe req/res, chama serviços e retorna JSON
│   ├── services/           # Camada de Regra de Negócio: cálculos, validações de negócio
│   ├── repositories/       # Camada de Dados: interações diretas com o Supabase / Banco
│   ├── middlewares/        # Middlewares (Autenticação JWT/Supabase, Tratamento de Erros, CORS)
│   ├── routes/             # Definição das rotas da API (agrupadas por recurso, ex: transactions.routes.ts)
│   ├── schemas/            # Schemas locais de validação (ou importados de packages/shared)
│   ├── app.ts              # Configuração do Express (middlewares globais, rotas)
│   └── server.ts           # Inicialização do servidor (porta, listener)

## FrontEnd

apps/web/
├── src/
│   ├── app/                # Rotas e páginas (App Router)
│   │   ├── (auth)/         # Grupo de rotas de login/cadastro
│   │   ├── (dashboard)/    # Grupo de rotas protegidas (transações, relatórios)
│   │   │   ├── dashboard/
│   │   │   ├── transactions/
│   │   │   └── layout.tsx  # Layout comum com sidebar e proteção de rota
│   │   ├── layout.tsx
│   │   └── page.tsx        # Landing Page
│   ├── components/         # Componentes UI reutilizáveis (botões, modais, tabelas)
│   │   ├── ui/             # Componentes base (shadcn/ui, etc.)
│   │   └── modules/        # Componentes específicos de domínio (ex: TransactionTable.tsx)
│   ├── services/           # Clientes HTTP (Axios ou Fetch) para comunicar com a API Express
│   ├── hooks/              # Custom hooks (ex: useTransactions, useAuth)



## Rodar o projeto

pnpm dev:web

pnpm dev:api

pnpm typecheck
