# Frontend — Jogo Trivia Multijogador

Frontend estático em HTML/CSS/JS que consome a API do backend.

## Funcionalidades

- Informar o nome do jogador
- Escolher a categoria
- Responder às perguntas com feedback imediato (certa/errada)
- Ver pontuação final e salvar a partida
- Ver ranking geral ou filtrado por categoria

## Como rodar

Com o backend rodando na porta 3000:

```bash
cd frontend
python -m http.server 3001
```

Acesse: http://localhost:3001

## Via Docker

```bash
docker compose up --build frontend
```

O frontend usa a API em `http://localhost:3000` (ou `http://<hostname>:3000`).
