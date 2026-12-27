# Projeto 08 — Jogo Trivia Multijogador

API REST para jogo de perguntas e respostas multijogador com ranking, partidas e categorias, desenvolvida com Node.js + Express.

## Stack

- Backend: Node.js, Express, CORS (porta 3000)
- Frontend: HTML/CSS/JS (porta 3001 / 8080) — pendente de criação

## Estrutura de pastas

```
projeto-08-jogo-trivia-multijogador/
├── backend/           # API Node + Express (porta 3000)
├── frontend/          # Front-end (HTML/CSS/JS) — vazio, será criado em seguida
├── README.md
├── docker-compose.yml
└── .gitignore
```

## Como rodar o backend

```bash
cd backend
npm install
npm start          # porta 3000 (ou PORT da variável de ambiente)
```

Endpoints principais:
- `GET /api/health` — status da API
- `GET /api/categorias` — lista de categorias
- `GET /api/perguntas?categoria=&dificuldade=` — lista de perguntas
- `POST /api/respostas` — valida resposta e retorna pontuação
- `GET /api/ranking?categoria=&limite=` — ranking por pontuação

## Como rodar o frontend

O frontend está vazio no momento. Será criado posteriormente. Para fallback estático:

```bash
cd frontend
python -m http.server 3001
```

## Via Docker

```bash
docker compose up --build
```

Serviços:
- `backend` — porta 3000 (mapped to 3000)
- `frontend` — porta 3001 (mapped to 3001)

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT` | `3000` | Porta do backend |

## O que foi testado

- `npm start` e `npm run dev` executam sem erros (Node.js 24)
- Rotas da API respondem com códigos HTTP esperados
- Inicialização via Dockerfile do backend funciona

## Links

- README do backend: `backend/README.md`

## Post-commit hook

Configurado para fazer `git push origin HEAD` automaticamente após cada commit.