<div align="center">

<img src="apps/web/src/app/icon.svg" alt="Pila, o mascote do FinnApp: uma moeda sorridente de óculos escuros" width="140" />

# FinnApp

**Sua grana sem drama.**

App de finanças pessoais que mostra o que falta pagar, o que sobra no mês
e quanto dá para gastar hoje.

[**Abrir o app**](https://finn-app-ten.vercel.app)

[![CI](https://github.com/gabriela70707/FinnApp/actions/workflows/ci.yml/badge.svg)](https://github.com/gabriela70707/FinnApp/actions/workflows/ci.yml)
![Next.js 16](https://img.shields.io/badge/Next.js-16-1B1B2F)
![React 19](https://img.shields.io/badge/React-19-6B4EFF)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3DB2FF)
![Express 5](https://img.shields.io/badge/Express-5-1B1B2F)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-2ED47A)

</div>

## Sobre

Planilha cansa, e app de banco só conta o que já aconteceu. O FinnApp transforma os números do mês em respostas diretas, com a ajuda do Pila, um mascote que muda de humor conforme a sua situação: de "Tá de boa!" a "Alerta vermelho!".

![Tela inicial: o Pila diz "Tá de boa!", com os totais do mês e a divisão dos gastos](docs/imagens/inicio.png)

## O que dá para fazer

- **Saber quanto gastar hoje:** um limite diário calculado para o mês fechar sem ficar no vermelho.
- **Organizar as entradas:** renda fixa e ganhos extras.
- **Controlar as contas:** contas fixas do mês, com o que já foi pago e o que falta.
- **Acompanhar os cartões:** a fatura é montada sozinha a partir das compras, sem contar o mesmo gasto duas vezes.
- **Derrotar os parcelados:** cada compra parcelada é um chefão que perde vida a cada parcela paga.
- **Juntar para os desejos:** cofrinho por item e estimativa de quantos meses faltam.
- **Manter o ritmo:** sequência de dias cuidando da grana e troféus para desbloquear.

### Parcelados viram chefões

![Dois parcelamentos com barra de vida e a grade de parcelas pagas](docs/imagens/parcelados.png)

### Troféus e sequência de dias

![Tela de troféus com sequência de 7 dias e 6 de 14 troféus desbloqueados](docs/imagens/trofeus.png)

*As telas usam dados de exemplo.*

## Instalar no celular ou no computador

O FinnApp é um PWA: instala direto pelo navegador, sem loja de aplicativos.

| Aparelho | Como instalar |
| --- | --- |
| Android (Chrome) | Toque em **Instalar o FinnApp** na tela de entrada ou em **Instalar app** no menu do navegador |
| iPhone e iPad (Safari) | Toque em **Compartilhar** e depois em **Adicionar à Tela de Início** |
| Computador (Chrome ou Edge) | Clique em **Instalar o FinnApp** ou no ícone de instalação da barra de endereço |

É preciso ter internet para usar o app.

## Como funciona por dentro

```mermaid
flowchart LR
    A["Navegador<br/>Next.js + React"] -- "login com Google" --> B["Supabase Auth"]
    A -- "token da sessão" --> C["API Express<br/>/api"]
    C -- "age em nome do usuário" --> D[("Postgres<br/>com RLS")]
    E["@finnapp/shared<br/>regras e validação"] -.-> A
    E -.-> C
```

- **Atualização otimista:** a tela muda na hora, e uma fila envia cada alteração para a API. Se algo falhar, o app avisa e recarrega os dados do servidor.
- **Regras em um lugar só:** cálculos, tipos e schemas Zod ficam em `packages/shared` e são usados pelo site e pela API.
- **Isolamento no banco:** a API usa o token de cada pessoa, sem chave de administrador. O Row Level Security do Postgres garante que cada conta só acesse os próprios dados.
- **Dinheiro em centavos:** os valores são números inteiros, sem erro de arredondamento.
- **Operações atômicas:** pagar uma fatura e marcar as parcelas acontece em uma única transação.
- **Integração contínua:** a cada push, o GitHub Actions confere os tipos, roda os testes das regras financeiras e gera o build.
- **Um deploy só:** em produção, o Express roda dentro do Next, em `/api`. Em desenvolvimento, é um servidor separado.

### Tecnologias

| Camada | Ferramentas |
| --- | --- |
| Site | Next.js 16, React 19, Tailwind CSS 4 |
| API | Node.js, Express 5, Zod |
| Banco e login | Supabase (Postgres, Auth com Google) |
| Monorepo | pnpm workspaces, TypeScript |
| Testes e CI | Vitest, GitHub Actions |
| Hospedagem | Vercel |

### Pastas

```text
apps/
  web/            Site em Next.js (telas, componentes, estado e PWA)
  api/            API em Express (routes > controllers > services > repositories)
packages/
  shared/         Tipos, schemas Zod e cálculos financeiros
supabase/
  migrations/     Tabelas, políticas de segurança e funções do banco
```

## Rodar no seu computador

**Você precisa de:** Node.js 22 ou mais novo, pnpm 10 e um projeto gratuito no [Supabase](https://supabase.com).

**1. Baixe o projeto e instale as dependências**

```bash
git clone https://github.com/gabriela70707/FinnApp.git
cd FinnApp
pnpm install
```

**2. Prepare o Supabase**

- No **SQL Editor**, rode os arquivos de `supabase/migrations` na ordem do nome.
- Em **Authentication**, ative o login com Google.
- Em **Authentication > URL Configuration**, adicione `http://localhost:3000/**` às Redirect URLs.

**3. Configure as variáveis de ambiente**

Copie cada `.env.example` e preencha com os dados do seu projeto:

| Copie | Para | Preencha |
| --- | --- | --- |
| `apps/web/.env.example` | `apps/web/.env.local` | `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| `apps/api/.env.example` | `apps/api/.env` | `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` |

Use sempre a chave pública (`sb_publishable_...`), nunca a `service_role`.

**4. Inicie a API e o site, cada um em um terminal**

```bash
pnpm dev:api
```

```bash
pnpm dev:web
```

Abra [http://localhost:3000](http://localhost:3000).

### Comandos

| Comando | O que faz |
| --- | --- |
| `pnpm dev:web` | Inicia o site na porta 3000 |
| `pnpm dev:api` | Inicia a API na porta 3333 |
| `pnpm build` | Gera a versão de produção do site e da API |
| `pnpm typecheck` | Confere os tipos de todo o projeto |
| `pnpm test` | Roda os testes das regras financeiras |

## Autoria e direitos

Projeto de portfólio criado por [Gabriela](https://github.com/gabriela70707).

O código está aqui para leitura e avaliação. Todos os direitos reservados: não é permitido copiar, publicar ou comercializar o projeto sem autorização.
