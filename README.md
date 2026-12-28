# Projeto 08 — Jogo Trivia Multijogador

Jogo de perguntas e respostas (trivia) com ranking, categorias e histórico de partidas. Backend em Node.js + Express com persistência em arquivo JSON e frontend em HTML/CSS/JS puro.

## Stack

- Backend: Node.js, Express, CORS (porta 3000)
- Frontend: HTML/CSS/JS estático (porta 3001)
- Dados: arquivos JSON (`backend/questions.json` e `backend/data/progresso.json`)

## Estrutura de pastas

```
projeto-08-jogo-trivia-multijogador/
├── backend/
│   ├── index.js            # API Express
│   ├── questions.json      # perguntas reais (Física, Matemática, História)
│   ├── data/               # progresso.json criado em tempo de execução (ignorado no git)
│   └── test/trivia.test.js # testes da API
├── frontend/
│   ├── index.html
│   ├── src/app.js
│   ├── src/styles.css
│   └── Dockerfile
├── README.md
└── docker-compose.yml
```

## Como rodar o backend

```bash
cd backend
npm install
npm start          # porta 3000 (ou PORT da variável de ambiente)
```

## Como rodar o frontend

Com o backend rodando, em outro terminal:

```bash
cd frontend
python -m http.server 3001
```

Acesse: http://localhost:3001

O frontend chama a API em `http://localhost:3000` (ou no hostname atual, porta 3000).

## Funcionalidades do frontend

- Digitar o nome do jogador
- Escolher a categoria (Física, Matemática ou História)
- Responder às perguntas e ver se acertou/errou (com a resposta correta)
- Ver a pontuação final e salvar a partida
- Ver o ranking geral ou filtrado por categoria

## Endpoints principais

- `GET /api/health` — status da API
- `GET /api/categorias` — lista de categorias
- `GET /api/perguntas?categoria=&dificuldade=` — perguntas filtradas (sem o gabarito)
- `POST /api/respostas` — valida resposta, pontua e persiste
- `GET /api/ranking?categoria=&limite=` — ranking por pontuação
- `GET /api/partidas?jogadorId=` — histórico de partidas do jogador
- `POST /api/partidas` — salva uma partida concluída

## Persistência

- Perguntas: `backend/questions.json`
- Jogadores, respostas, pontuações e partidas: `backend/data/progresso.json`
  (criado automaticamente; caminho pode ser alterado com a variável `PROGRESS_FILE`)

## Testes

```bash
cd backend
npm test
```

Testes usam um arquivo temporário e não alteram os dados reais.

## Via Docker

```bash
docker compose up --build
```

Serviços:
- `backend` — porta 3000
- `frontend` — porta 3001

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `PORT` | `3000` | Porta do backend |
| `PROGRESS_FILE` | `backend/data/progresso.json` | Arquivo de persistência do progresso |

## Limitações conhecidas

- Cada categoria tem 6 perguntas (fácil, média e difícil).
- O "multijogador" é assíncrono via ranking compartilhado, sem salas em tempo real.
- O pontuador considera 1 ponto por resposta certa.
