# Lab08 API

Projeto desenvolvido no Lab08 da comunidade Juniando. API em Node.js + Express + TypeScript, com Prisma (PostgreSQL).

## Requisitos

- Node.js 20+
- Uma instância PostgreSQL (local ou hospedada)

## Como rodar

```bash
npm install
cp .env.example .env   # preencha as variáveis
npx prisma generate    # gera o client do Prisma em generated/prisma
npm run db:push        # cria as tabelas no banco de DIRECT_URL
npm run db:seed        # categorias iniciais
npm run dev
```

A API sobe em `http://localhost:3001` (ou na `PORT` definida no `.env`).

## Variáveis de ambiente

Veja [`.env.example`](./.env.example).

| Variável         | Descrição                         |
| ---------------- | --------------------------------- |
| `PORT`           | Porta do servidor (padrão `3001`) |
| `DIRECT_URL`     | String de conexão do PostgreSQL   |
| `JWT_PUBLIC_KEY` | Chave pública (RS256) do JWT      |

Também são lidas `CORS_ORIGIN` (padrão `http://localhost:3000`) e `BUSINESS_ID` (padrão `default`).

## Rotas de produtos

Todas em `/api` e exigem `Authorization: Bearer <token>` do serviço de autenticação.

| Rota                         | Descrição                                     |
| ---------------------------- | --------------------------------------------- |
| `GET /categories`            | Categorias ativas                             |
| `GET /products?status=`      | Lista (`active`, padrão, `inactive` ou `all`) |
| `GET /products/:id`          | Um produto                                    |
| `POST /products`             | Cadastra, com estoque zero                    |
| `PATCH /products/:id`        | Edita (o estoque não é editável)              |
| `PATCH /products/:id/status` | `{ "active": boolean }` desativa ou reativa   |

## Documentação da API (Swagger)

Com o servidor rodando, acesse `http://localhost:3001/docs`.
A especificação OpenAPI fica em `src/lib/swagger.ts`; ao criar uma rota nova, documente-a ali.

## Padrão de respostas

Sucesso:

```json
{ "success": true, "message": "opcional", "data": {} }
```

Erro:

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Dados inválidos", "details": [] }
}
```

Use `sendSuccess` / `sendError` (`src/lib/response.ts`) nas respostas e lance `AppError`
(`src/error/AppError.ts`) para erros esperados, por exemplo `throw AppError.notFound("Usuário não encontrado")`.
O middleware global (`src/middleware/errorHandler.ts`) converte `AppError`, `ZodError`, JSON inválido
e rotas inexistentes (404) para o formato acima; qualquer outro erro vira `500`.

## Health check

`GET /health` retorna `200` com `status`, `uptime` e `timestamp`.

## Scripts

| Comando                           | Descrição              |
| --------------------------------- | ---------------------- |
| `npm run dev`                     | Servidor em modo watch |
| `npm run lint` / `lint:fix`       | ESLint                 |
| `npm run format` / `format:check` | Prettier               |

## Estrutura

```
src/
  controllers/  handlers das rotas
  error/        classes de erro
  lib/          utilitários (respostas, swagger)
  middleware/   middlewares (erros)
  routes/       definição das rotas
  schemas/      schemas zod
  services/     regras de negócio
```
