# Jogo Trivia Multijogador - Backend

API REST para jogo de trivia multijogador usando Node.js + Express.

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
node --test test/trivia.test.ts
# ou sintaxe básica
node --check index.js
```

## Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Verificação de saúde da API |
| GET | `/api/categorias` | Lista categorias (seed) |
| GET | `/api/perguntas?categoria=&dificuldade=` | Lista perguntas com filtro opcional |
| POST | `/api/respostas` | Valida resposta e retorna pontuação |
| GET | `/api/partidas?jogadorId=` | Histórico de partidas de um jogador |
| POST | `/api/partidas` | Salva uma partida (jogo) |
| GET | `/api/ranking?categoria=&limite=` | Ranking: melhor pontuação por jogador |

## Seed de dados

- 3 categorias: Física, Matemática, História
- 10 perguntas distribuídas entre as categorias
