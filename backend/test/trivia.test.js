import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Usa um arquivo temporário para não sujar os dados reais.
const tmpFile = path.join(os.tmpdir(), `trivia-test-${Date.now()}.json`);
process.env.PROGRESS_FILE = tmpFile;

const { app } = await import('../index.js');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
});

async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const response = await fetch(`${baseUrl}${url}`, options);
  return { status: response.status, body: await response.json() };
}

test('GET /api/health retorna status ok', async () => {
  const { status, body } = await api('GET', '/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'ok');
});

test('GET /api/categorias retorna as categorias reais', async () => {
  const { status, body } = await api('GET', '/api/categorias');
  assert.equal(status, 200);
  assert.deepEqual(body.categories, ['Física', 'Matemática', 'História']);
});

test('GET /api/perguntas filtra por categoria e não expõe o gabarito', async () => {
  const { status, body } = await api('GET', '/api/perguntas?categoria=F%C3%ADsica');
  assert.equal(status, 200);
  assert.ok(body.length >= 3);
  for (const q of body) {
    assert.equal(q.categoria, 'Física');
    assert.ok(Array.isArray(q.opcoes));
    assert.ok(q.opcoes.length >= 2);
    assert.equal(q.resposta_certa, undefined);
  }
});

test('POST /api/respostas pontua resposta certa, persiste e aparece no ranking', async () => {
  const resposta = await api('POST', '/api/respostas', {
    jogadorId: 'ana',
    perguntaId: 'fisica-1',
    resposta: 'Newton',
  });
  assert.equal(resposta.status, 200);
  assert.equal(resposta.body.correta, true);
  assert.equal(resposta.body.pontos, 1);
  assert.equal(resposta.body.pontuacaoTotal, 1);

  // Persistência em arquivo
  const saved = JSON.parse(fs.readFileSync(tmpFile, 'utf-8'));
  assert.equal(saved.players.ana.pontuacaoTotal, 1);

  const ranking = await api('GET', '/api/ranking');
  assert.equal(ranking.status, 200);
  assert.equal(ranking.body[0].jogadorId, 'ana');
  assert.equal(ranking.body[0].pontuacao, 1);
});

test('POST /api/respostas zera resposta errada', async () => {
  const { status, body } = await api('POST', '/api/respostas', {
    jogadorId: 'bruno',
    perguntaId: 'fisica-1',
    resposta: 'Joule',
  });
  assert.equal(status, 200);
  assert.equal(body.correta, false);
  assert.equal(body.pontos, 0);
  assert.equal(body.pontuacaoTotal, 0);
});

test('GET /api/ranking filtra por categoria', async () => {
  await api('POST', '/api/respostas', {
    jogadorId: 'ana',
    perguntaId: 'historia-1',
    resposta: 'Deodoro da Fonseca',
  });
  const fisica = await api('GET', '/api/ranking?categoria=F%C3%ADsica');
  const historia = await api('GET', '/api/ranking?categoria=Hist%C3%B3ria');
  assert.equal(fisica.body[0].jogadorId, 'ana');
  assert.equal(fisica.body[0].pontuacao, 1);
  assert.equal(historia.body[0].jogadorId, 'ana');
  assert.equal(historia.body[0].pontuacao, 1);
});

test('POST /api/partidas salva partida e GET lista histórico', async () => {
  const salva = await api('POST', '/api/partidas', {
    jogadorId: 'ana',
    categoria: 'Física',
    pontuacao: 3,
    totalPerguntas: 5,
  });
  assert.equal(salva.status, 201);
  const lista = await api('GET', '/api/partidas?jogadorId=ana');
  assert.equal(lista.status, 200);
  assert.equal(lista.body.length, 1);
  assert.equal(lista.body[0].pontuacao, 3);
});

test('POST /api/respostas valida campos obrigatórios', async () => {
  const { status } = await api('POST', '/api/respostas', { jogadorId: 'ana' });
  assert.equal(status, 400);
});
