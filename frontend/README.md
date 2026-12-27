# Frontend — Jogo Trivia Multijogador

Este front-end está vazio e será criado em uma etapa posterior. 

Enquanto não existir o front-end, é servida uma página estática mínima (`index.html`) como placeholder, acessível via Docker na porta 3001.

## Como rodar (fallback estático)

```bash
cd frontend
python -m http.server 3001
```

Acesse: http://localhost:3001

## Como rodar via Docker

```bash
docker compose up --build frontend
```

Acesse: http://localhost:3001

## Backend

O backend Node.js + Express roda na porta 3000 e expõe a API REST em `/api/*`.