import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory storage
let questions = [];
let categories = [];
let players = new Map(); // jogadorId -> {respostas: [], partidas: []}
let rankings = new Map(); // jogadorId -> {pontuacao: number}

function seedQuestions() {
  const categories = ['Física', 'Matemática', 'História'];
  categories.forEach(cat => {
    for (let i = 1; i <= 5; i++) {
      questions.push({
        id: `${cat}-${i}`,
        categoria: cat,
        dificuldade: 'fácil',
        pergunta: `Pergunta ${cat}: Qual é o resultado de ${i * 2 + 1}?`,
        resposta_certa: String(i * 2 + 1),
        resposta_errada_possivel: String((i * 2 + 1) % 2 === 0 ? 'Paridade' : 'Divisibilidade')
      });
    }
  });
  while (questions.length < 10) {
    questions.push({
      id: 'geral-1',
      categoria: '',
      dificuldade: 'média',
      pergunta: 'Qual é a capital do Brasil?',
      resposta_certa: 'Brasília',
      resposta_errada_possivel: 'Rio de Janeiro'
    });
  }
}

seedQuestions();

// Seed categories
categories = [...new Set(questions.map(q => q.categoria))];

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/categorias', (_req, res) => {
  res.json({ categories });
});

app.get('/api/perguntas', (req, res) => {
  const cat = req.query.categoria || '';
  const diff = req.query.dificuldade || 'fácil';
  const filtered = questions.filter(q => q.categoria === cat && q.dificuldade === diff);
  res.json(filtered);
});

app.post('/api/respostas', (req, res) => {
  const { jogadorId, perguntaId, resposta } = req.body;
  if (!jogadorId || !perguntaId || !resposta) {
    return res.status(400).json({ error: 'JogadorId, perguntaId e resposta são obrigatórios' });
  }
  const question = questions.find(q => q.id === perguntaId);
  if (!question) {
    return res.status(404).json({ error: 'Pergunta não encontrada' });
  }
  let pontos = 0;
  if (resposta === question.resposta_certa) {
    pontos += 1;
  } else if (resposta === question.resposta_errada_possivel) {
    pontos += 0.5;
  }
  if (!players.has(jogadorId)) {
    players.set(jogadorId, { respostas: [], partidas: [] });
  }
  const player = players.get(jogadorId);
  player.respostas.push({ jogadorId, perguntaId, resposta, pontos });
  // Update ranking
  if (!rankings.has(jogadorId) || rankings.get(jogadorId) < pontos) {
    rankings.set(jogadorId, pontos);
  }
  res.json({ mensagem: 'Resposta registrada', jogadorId, perguntaId, resposta, pontos: pontos });
});

app.get('/api/partidas', (req, res) => {
  const jogadorId = req.query.jogadorId || '';
  let partidas = [];
  if (jogadorId) {
    const player = players.get(jogadorId);
    if (player) {
      partidas = player.partidas;
    }
  }
  res.json(partidas);
});

app.post('/api/partidas', (req, res) => {
  const { jogadorId, perguntaId, resposta } = req.body;
  if (!jogadorId || !perguntaId || !resposta) {
    return res.status(400).json({ error: 'JogadorId, perguntaId e resposta são obrigatórios' });
  }
  const question = questions.find(q => q.id === perguntaId);
  if (!question) {
    return res.status(404).json({ error: 'Pergunta não encontrada' });
  }
  const partida = {
    jogadorId,
    perguntaId,
    resposta,
    pontos: (resposta === question.resposta_certa) ? 1 : (resposta === question.resposta_errada_possivel ? 0.5 : 0),
    data: {}
  };
  if (!players.has(jogadorId)) {
    players.set(jogadorId, { respostas: [], partidas: [] });
  }
  const player = players.get(jogadorId);
  player.partidas.push(partida);
  res.json({ mensagem: 'Partida salva', partida });
});

app.get('/api/ranking', (req, res) => {
  const cat = req.query.categoria || '';
  const limit = parseInt(req.query.limite) || 10;
  let results = [];
  for (const [playerId, score] of rankings.entries()) {
    results.push({ jogadorId: playerId, pontuacao: score });
  }
  results.sort((a,b)=> b.pontuacao - a.pontuacao);
  res.json(results.slice(0, limit));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
