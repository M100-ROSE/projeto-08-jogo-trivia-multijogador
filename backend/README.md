# Jogo Trivia Multijogador - Backend

API REST para jogo de trivia multijogador usando Node.js + Express, com perguntas reais e persistência em arquivo JSON.

## Instalação

```bash
npm install
```

## Execução

```bash
npm start
# ou modo desenvolvimento com watch
npm run dev
```

O servidor roda na porta `3000` (ou `PORT` da variável de ambiente).

## Testes

```bash
npm test          # executa test/trivia.test.js
node --check index.js  # verificação de sintaxe
```

## Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Verificação de saúde da API |
| GET | `/api/categorias` | Lista categorias |
| GET | `/api/perguntas?categoria=&dificuldade=` | Lista perguntas (sem a resposta certa) |
| POST | `/api/respostas` | Valida resposta, pontua e salva |
| GET | `/api/partidas?jogadorId=` | Histórico de partidas do jogador |
| POST | `/api/partidas` | Salva uma partida concluída |
| GET | `/api/ranking?categoria=&limite=` | Ranking por pontuação |

## Dados

- Perguntas reais em `questions.json`.
- Progresso (jogadores, respostas, pontuação, partidas) em `data/progresso.json`, criado automaticamente.
- O caminho do arquivo de progresso pode ser alterado com a variável de ambiente `PROGRESS_FILE`.
