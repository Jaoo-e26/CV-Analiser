import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPrompt, handleAnalyzeRequest, validateAnalysisInput } from '../api/_analyzer.js';

const validBody = { resumeText: 'Currículo válido com texto suficiente para analisar experiência em tecnologia.', jobText: 'Vaga de frontend com React.' };

test('rejeita currículo curto ou vazio', () => {
  assert.match(validateAnalysisInput({ resumeText: '   ' }).error, /40 caracteres/);
  assert.match(validateAnalysisInput({ resumeText: 'Curto demais' }).error, /40 caracteres/);
});

test('aceita e normaliza entrada válida', () => {
  const result = validateAnalysisInput({ resumeText: ` ${validBody.resumeText} `, jobText: ' Vaga. ' });
  assert.equal(result.resumeText, validBody.resumeText);
  assert.equal(result.jobText, 'Vaga.');
});

test('rejeita entrada acima do limite', () => {
  assert.match(validateAnalysisInput({ resumeText: 'a'.repeat(20001) }).error, /20000/);
  assert.match(validateAnalysisInput({ resumeText: validBody.resumeText, jobText: 'x'.repeat(20001) }).error, /20000/);
});

test('inclui currículo, vaga e seções no prompt', () => {
  const prompt = buildPrompt(validBody);
  assert.match(prompt, /Descrição da vaga/);
  assert.match(prompt, /## Pontuação de alinhamento/);
  assert.match(prompt, /Currículo válido/);
});

test('não chama Gemini quando o currículo é inválido', async () => {
  let called = false;
  const result = await handleAnalyzeRequest({ resumeText: 'oi' }, 'key', () => { called = true; });
  assert.equal(called, false);
  assert.equal(result.status, 400);
});

test('retorna erro de configuração quando falta chave', async () => {
  const result = await handleAnalyzeRequest(validBody, '');
  assert.equal(result.status, 500);
  assert.match(result.data.error, /GEMINI_API_KEY/);
});

test('usa o modelo atual e devolve análise', async () => {
  let request;
  const result = await handleAnalyzeRequest(validBody, 'server-key', (apiKey) => {
    assert.equal(apiKey, 'server-key');
    return { models: { generateContent: async (options) => { request = options; return { text: '## Resumo\nAnálise teste.' }; } } };
  });
  assert.equal(request.model, 'gemini-3.5-flash-lite');
  assert.equal(result.status, 200);
  assert.match(result.data.analysis, /## Resumo/);
});

test('mapeia limite e instabilidade para mensagens claras', async () => {
  for (const [status, pattern] of [[429, /Limite/], [503, /sobrecarregado/]]) {
    const result = await handleAnalyzeRequest(validBody, 'key', () => ({ models: { generateContent: async () => { throw Object.assign(new Error('provider error'), { status }); } } }));
    assert.equal(result.status, status);
    assert.match(result.data.error, pattern);
  }
});

test('trata resposta vazia da IA', async () => {
  const result = await handleAnalyzeRequest(validBody, 'key', () => ({ models: { generateContent: async () => ({ text: '  ' }) } }));
  assert.equal(result.status, 502);
  assert.match(result.data.error, /sem conteúdo/);
});
