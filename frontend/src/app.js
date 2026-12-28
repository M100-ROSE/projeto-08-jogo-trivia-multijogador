const API_BASE =
  window.location.protocol === 'file:'
    ? 'http://localhost:3000'
    : `${window.location.protocol}//${window.location.hostname}:3000`;

const state = {
  jogadorId: '',
  categoria: '',
  perguntas: [],
  indice: 0,
  pontuacao: 0,
  aguardando: false,
};

const el = {
  telaInicio: document.getElementById('tela-inicio'),
  telaJogo: document.getElementById('tela-jogo'),
  telaFim: document.getElementById('tela-fim'),
  formInicio: document.getElementById('form-inicio'),
  nome: document.getElementById('nome'),
  categoria: document.getElementById('categoria'),
  jogadorAtual: document.getElementById('jogador-atual'),
  progresso: document.getElementById('progresso'),
  pergunta: document.getElementById('pergunta'),
  opcoes: document.getElementById('opcoes'),
  feedback: document.getElementById('feedback'),
  btnProxima: document.getElementById('btn-proxima'),
  btnReiniciar: document.getElementById('btn-reiniciar'),
  resultado: document.getElementById('resultado'),
  rankingLista: document.getElementById('ranking-lista'),
  rankingVazio: document.getElementById('ranking-vazio'),
  rankingCategoria: document.getElementById('ranking-categoria'),
};

async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Erro ${response.status}`);
  }
  return data;
}

function mostrarTela(tela) {
  for (const t of [el.telaInicio, el.telaJogo, el.telaFim]) {
    t.hidden = t !== tela;
  }
}

async function carregarCategorias() {
  const { categories } = await api('/api/categorias');
  el.categoria.innerHTML = '';
  el.rankingCategoria.innerHTML = '<option value="">Geral</option>';
  for (const cat of categories) {
    const opt1 = document.createElement('option');
    opt1.value = cat;
    opt1.textContent = cat;
    el.categoria.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = cat;
    opt2.textContent = cat;
    el.rankingCategoria.appendChild(opt2);
  }
}

async function carregarRanking() {
  const cat = el.rankingCategoria.value;
  const query = cat ? `?categoria=${encodeURIComponent(cat)}` : '';
  const ranking = await api(`/api/ranking${query}`);
  el.rankingLista.innerHTML = '';
  el.rankingVazio.hidden = ranking.length > 0;
  ranking.forEach((item, index) => {
    const li = document.createElement('li');
    const nome = document.createElement('span');
    nome.textContent = `${index + 1}. ${item.jogadorId}`;
    const pontos = document.createElement('span');
    pontos.className = 'pontos';
    pontos.textContent = `${item.pontuacao} pt`;
    li.appendChild(nome);
    li.appendChild(pontos);
    el.rankingLista.appendChild(li);
  });
}

async function iniciarJogo(e) {
  e.preventDefault();
  const nome = el.nome.value.trim();
  if (!nome) return;
  state.jogadorId = nome;
  state.categoria = el.categoria.value;
  state.indice = 0;
  state.pontuacao = 0;
  state.aguardando = false;

  try {
    const perguntas = await api(
      `/api/perguntas?categoria=${encodeURIComponent(state.categoria)}`
    );
    if (!perguntas.length) {
      alert('Nenhuma pergunta encontrada para esta categoria.');
      return;
    }
    state.perguntas = perguntas;
    el.jogadorAtual.textContent = `Jogador: ${state.jogadorId}`;
    mostrarTela(el.telaJogo);
    renderizarPergunta();
  } catch (err) {
    alert(`Não foi possível carregar as perguntas: ${err.message}`);
  }
}

function renderizarPergunta() {
  const q = state.perguntas[state.indice];
  state.aguardando = false;
  el.feedback.textContent = '';
  el.feedback.className = 'feedback';
  el.btnProxima.hidden = true;
  el.progresso.textContent = `Pergunta ${state.indice + 1} de ${state.perguntas.length} • ${state.pontuacao} pt`;
  el.pergunta.textContent = q.pergunta;
  el.opcoes.innerHTML = '';

  for (const opcao of q.opcoes) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'opcao';
    btn.textContent = opcao;
    btn.addEventListener('click', () => responder(q, opcao, btn));
    el.opcoes.appendChild(btn);
  }
}

async function responder(q, resposta, botaoClicado) {
  if (state.aguardando) return;
  state.aguardando = true;

  const botoes = [...el.opcoes.querySelectorAll('.opcao')];
  botoes.forEach((b) => (b.disabled = true));

  try {
    const resultado = await api('/api/respostas', {
      method: 'POST',
      body: JSON.stringify({
        jogadorId: state.jogadorId,
        perguntaId: q.id,
        resposta,
      }),
    });

    if (resultado.correta) {
      state.pontuacao += resultado.pontos;
      botaoClicado.classList.add('certa');
      el.feedback.textContent = 'Resposta correta!';
      el.feedback.classList.add('ok');
    } else {
      botaoClicado.classList.add('errada');
      const certaBtn = botoes.find((b) => b.textContent === resultado.resposta_certa);
      if (certaBtn) certaBtn.classList.add('certa');
      el.feedback.textContent = `Resposta incorreta. A correta é: ${resultado.resposta_certa}`;
      el.feedback.classList.add('falhou');
    }

    el.progresso.textContent = `Pergunta ${state.indice + 1} de ${state.perguntas.length} • ${state.pontuacao} pt`;
    el.btnProxima.hidden = false;
    el.btnProxima.textContent =
      state.indice + 1 < state.perguntas.length ? 'Próxima' : 'Ver resultado';

    carregarRanking().catch(() => {});
  } catch (err) {
    el.feedback.textContent = `Erro ao enviar resposta: ${err.message}`;
    el.feedback.classList.add('falhou');
    botoes.forEach((b) => (b.disabled = false));
    state.aguardando = false;
  }
}

async function proximaPergunta() {
  if (state.indice + 1 < state.perguntas.length) {
    state.indice += 1;
    renderizarPergunta();
  } else {
    await finalizarJogo();
  }
}

async function finalizarJogo() {
  el.resultado.textContent = `${state.jogadorId}, você fez ${state.pontuacao} de ${state.perguntas.length} pontos na categoria ${state.categoria}.`;
  mostrarTela(el.telaFim);
  try {
    await api('/api/partidas', {
      method: 'POST',
      body: JSON.stringify({
        jogadorId: state.jogadorId,
        categoria: state.categoria,
        pontuacao: state.pontuacao,
        totalPerguntas: state.perguntas.length,
      }),
    });
    await carregarRanking();
  } catch (err) {
    console.error('Erro ao salvar partida:', err);
  }
}

function reiniciar() {
  mostrarTela(el.telaInicio);
  el.formInicio.reset();
}

el.formInicio.addEventListener('submit', iniciarJogo);
el.btnProxima.addEventListener('click', proximaPergunta);
el.btnReiniciar.addEventListener('click', reiniciar);
el.rankingCategoria.addEventListener('change', () => carregarRanking().catch(() => {}));

(async function init() {
  try {
    await carregarCategorias();
    await carregarRanking();
  } catch (err) {
    el.rankingVazio.hidden = false;
    el.rankingVazio.textContent = `Não foi possível conectar ao backend em ${API_BASE}. Ele está rodando?`;
  }
})();
