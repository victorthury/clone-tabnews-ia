# clone-tabnews-ia

Clone do [TabNews](https://tabnews.com.br), feito para o curso [curso.dev](https://curso.dev), com agentes de IA escrevendo o código.

## Stack

- Next.js (App Router)
- React
- PostgreSQL 19 (no Docker, apenas local; credenciais em `.env.development`)

## Comandos

- `docker compose up -d`: sobe o banco local na porta 5432
- `docker compose down`: desliga o banco local (os dados ficam no volume)
- `npm run dev`: servidor de desenvolvimento na porta 8000
- `npm run build`: build de produção
- `npm run start`: servidor de produção na porta 8000
- `npm run lint`: verifica o código com o ESLint
- `npm run format`: formata os arquivos com o Prettier
- `npm run format:check`: verifica a formatação sem alterar os arquivos
- `npm test`: faz o build, sobe o servidor de produção, roda os testes com o Vitest e desliga o servidor (o banco local precisa estar rodando)

## Testes

- Toda rota precisa de um teste E2E, que acessa o servidor e o banco de verdade (sem mocks). Os testes ficam em `tests/`.
