import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPrompt, handleAnalyzeRequest, validateAnalysisInput } from '../api/_analyzer.js';

function fakeResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

test('rejeita currículo curto ou vazio', () => {
  assert.match(validateAnalysisInput({ resumeText: '   ' }).error, /40 caracteres/);
  assert.match(validateAnalysisInput({ resumeText: 'Curto demais' }).error, /40 caracteres/);
});

test('aceita entrada válida e normaliza espaços', () => {
  const result = validateAnalysisInput({
    resumeText: '  Experiência em JavaScript, React e Node.js com projetos publicados.  ',
    jobText: '  Vaga para desenvolvedor frontend.  ',
  });

  assert.equal(result.error, undefined);
  assert.equal(result.resumeText, 'Experiência em JavaScript, React e Node.js com projetos publicados.');
  assert.equal(result.jobText, 'Vaga para desenvolvedor frontend.');
});

test('rejeita entrada acima do limite', () => {
  const result = validateAnalysisInput({ resumeText: 'a'.repeat(20001) });
  assert.match(result.error, /20000 caracteres/);
});

test('inclui a descrição da vaga no prompt quando fornecida', () => {
  const prompt = buildPrompt({
    resumeText: 'Currículo de teste com experiência suficiente para validação.',
    jobText: 'Vaga de frontend com React.',
  });

  assert.match(prompt, /Descrição da vaga/);
  assert.match(prompt, /## Pontuação de alinhamento/);
});

test('não chama o Gemini quando o currículo é inválido', async () => {
  let called = false;
  const result = await handleAnalyzeRequest({ resumeText: 'oi' }, 'chave', async () => {
    called = true;
  });

  assert.equal(called, false);
  assert.equal(result.status, 400);
});

test('retorna erro de configuração sem chave no servidor', async () => {
  const result = await handleAnalyzeRequest({ resumeText: 'Currículo válido com texto suficiente para a análise.' }, '');
  assert.equal(result.status, 500);
  assert.match(result.data.error, /GEMINI_API_KEY/);
});

test('retorna análise quando o Gemini responde com sucesso', async () => {
  const result = await handleAnalyzeRequest(
    { resumeText: 'Currículo válido com texto suficiente para a análise.' },
    'chave',
    async () => fakeResponse(200, {
      candidates: [{ content: { parts: [{ text: '## Resumo\nAnálise de teste.' }] } }],
    })
  );

  assert.equal(result.status, 200);
  assert.match(result.data.analysis, /## Resumo/);
});

test('mapeia limites e instabilidade do serviço para mensagens claras', async () => {
  const rate = await handleAnalyzeRequest(
    { resumeText: 'Currículo válido com texto suficiente para a análise.' },
    'chave',
    async () => fakeResponse(429, {})
  );

  const unavailable = await handleAnalyzeRequest(
    { resumeText: 'Currículo válido com texto suficiente para a análise.' },
    'chave',
    async () => fakeResponse(503, {})
  );

  assert.equal(rate.status, 429);
  assert.match(rate.data.error, /limite/);
  assert.equal(unavailable.status, 503);
  assert.match(unavailable.data.error, /sobrecarregado/);
});

test('trata resposta vazia da IA', async () => {
  const result = await handleAnalyzeRequest(
    { resumeText: 'Currículo válido com texto suficiente para a análise.' },
    'chave',
    async () => fakeResponse(200, { candidates: [{ content: { parts: [{}] } }] })
  );

  assert.equal(result.status, 502);
  assert.match(result.data.error, /sem conteúdo/);
});
