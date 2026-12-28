import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const QUESTIONS_FILE = path.join(__dirname, 'questions.json');
const PROGRESS_FILE =
  process.env.PROGRESS_FILE || path.join(__dirname, 'data', 'progresso.json');

const app = express();
app.use(cors());
app.use(express.json());

function loadQuestions() {
  return JSON.parse(fs.readFileSync(QUESTIONS_FILE, 'utf-8'));
}

function loadProgress() {
  if (!fs.existsSync(PROGRESS_FILE)) {
    return { players: {} };
  }
  try {
    const data = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf-8'));
    if (!data.players || typeof data.players !== 'object') {
      data.players = {};
    }
    return data;
  } catch {
    return { players: {} };
  }
}

function saveProgress(progress) {
  fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true });
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2), 'utf-8');
}

const questions = loadQuestions();
const categories = [...new Set(questions.map((q) => q.categoria))];
let progress = loadProgress();

function getPlayer(jogadorId) {
  if (!progress.players[jogadorId]) {
    progress.players[jogadorId] = {
      respostas: [],
      partidas: [],
      pontuacaoTotal: 0,
      pontuacaoPorCategoria: {},
    };
  }
  return progress.players[jogadorId];
}

// Remove a resposta certa para não entregar o gabarito ao frontend.
function publicQuestion(q) {
  return {
    id: q.id,
    categoria: q.categoria,
    dificuldade: q.dificuldade,
    pergunta: q.pergunta,
    opcoes: q.opcoes,
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/categorias', (_req, res) => {
  res.json({ categories });
});

app.get('/api/perguntas', (req, res) => {
  const cat = req.query.categoria || '';
  const diff = req.query.dificuldade || '';
  let filtered = questions;
  if (cat) filtered = filtered.filter((q) => q.categoria === cat);
  if (diff) filtered = filtered.filter((q) => q.dificuldade === diff);
  res.json(filtered.map(publicQuestion));
});

app.post('/api/respostas', (req, res) => {
  const { jogadorId, perguntaId, resposta } = req.body || {};
  if (!jogadorId || !perguntaId || resposta === undefined || resposta === null || resposta === '') {
    return res.status(400).json({ error: 'JogadorId, perguntaId e resposta são obrigatórios' });
  }
  const question = questions.find((q) => q.id === perguntaId);
  if (!question) {
    return res.status(404).json({ error: 'Pergunta não encontrada' });
  }
  const correta = resposta === question.resposta_certa;
  const pontos = correta ? 1 : 0;

  const player = getPlayer(jogadorId);
  player.respostas.push({ jogadorId, perguntaId, categoria: question.categoria, resposta, correta, pontos });
  player.pontuacaoTotal += pontos;
  player.pontuacaoPorCategoria[question.categoria] =
    (player.pontuacaoPorCategoria[question.categoria] || 0) + pontos;
  saveProgress(progress);

  res.json({
    mensagem: 'Resposta registrada',
    jogadorId,
    perguntaId,
    resposta,
    correta,
    resposta_certa: question.resposta_certa,
    pontos,
    pontuacaoTotal: player.pontuacaoTotal,
  });
});

app.get('/api/partidas', (req, res) => {
  const jogadorId = req.query.jogadorId || '';
  if (!jogadorId) {
    return res.json([]);
  }
  const player = progress.players[jogadorId];
  res.json(player ? player.partidas : []);
});

app.post('/api/partidas', (req, res) => {
  const { jogadorId, categoria, pontuacao, totalPerguntas } = req.body || {};
  if (!jogadorId) {
    return res.status(400).json({ error: 'JogadorId é obrigatório' });
  }
  const player = getPlayer(jogadorId);
  const partida = {
    jogadorId,
    categoria: categoria || '',
    pontuacao: Number(pontuacao) || 0,
    totalPerguntas: Number(totalPerguntas) || 0,
    data: new Date().toISOString(),
  };
  player.partidas.push(partida);
  saveProgress(progress);
  res.status(201).json({ mensagem: 'Partida salva', partida });
});

app.get('/api/ranking', (req, res) => {
  const cat = req.query.categoria || '';
  const limit = Math.max(1, parseInt(req.query.limite, 10) || 10);
  const results = Object.entries(progress.players)
    .map(([jogadorId, player]) => ({
      jogadorId,
      pontuacao: cat
        ? player.pontuacaoPorCategoria?.[cat] || 0
        : player.pontuacaoTotal || 0,
    }))
    .filter((r) => r.pontuacao > 0)
    .sort((a, b) => b.pontuacao - a.pontuacao)
    .slice(0, limit);
  res.json(results);
});

const PORT = process.env.PORT || 3000;
const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

export { app, PROGRESS_FILE };
export default app;
