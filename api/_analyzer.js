import { GoogleGenAI } from '@google/genai';

const MAX_INPUT_LENGTH = 20000;
const SYSTEM_PROMPT = `Você é um analista de currículos.
Responda em português do Brasil e use sempre esta estrutura em Markdown:

## Resumo
Um parágrafo curto sobre o perfil e a impressão geral.

## Pontos fortes
Lista de pontos concretos encontrados no currículo.

## Lacunas e riscos
Lista de lacunas ou pontos que precisam de atenção. Se houver descrição de vaga, compare requisitos e evidências.

## Palavras-chave relevantes
Lista de palavras-chave para ATS e recrutadores.

## Sugestões de melhoria
Lista de ações práticas e priorizadas.

## Pontuação de alinhamento
Informe uma pontuação de 0 a 100 apenas quando existir descrição de vaga. Sem a vaga, escreva "Não calculada — nenhuma descrição de vaga foi fornecida" e explique brevemente que a pontuação depende de um contexto. Deixe claro que a pontuação é uma estimativa heurística e não uma decisão definitiva.

Seja específico, objetivo e não invente experiências ou qualificações que não aparecem no currículo.`;

export function validateAnalysisInput(body) {
  const resumeText = typeof body?.resumeText === 'string' ? body.resumeText.trim() : '';
  const jobText = typeof body?.jobText === 'string' ? body.jobText.trim() : '';
  if (resumeText.length < 40) return { error: 'Envie um currículo com pelo menos 40 caracteres.' };
  if (resumeText.length > MAX_INPUT_LENGTH || jobText.length > MAX_INPUT_LENGTH) {
    return { error: `O texto deve ter no máximo ${MAX_INPUT_LENGTH} caracteres.` };
  }
  return { resumeText, jobText };
}

export function buildPrompt({ resumeText, jobText }) {
  return `${SYSTEM_PROMPT}\n\nCurrículo:\n${resumeText}${jobText ? `\n\nDescrição da vaga:\n${jobText}` : ''}`;
}

export async function handleAnalyzeRequest(body, apiKey, clientFactory = (key) => new GoogleGenAI({ apiKey: key })) {
  const validation = validateAnalysisInput(body);
  if (validation.error) return { status: 400, data: { error: validation.error } };
  if (!apiKey) return { status: 500, data: { error: 'GEMINI_API_KEY não está configurada no servidor.' } };

  try {
    const client = clientFactory(apiKey);
    const response = await client.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: buildPrompt(validation),
      config: { temperature: 0.4, maxOutputTokens: 2048 },
    });
    const analysis = response.text?.trim();
    if (!analysis) return { status: 502, data: { error: 'A IA respondeu sem conteúdo utilizável. Tente novamente.' } };
    return { status: 200, data: { analysis } };
  } catch (err) {
    const status = Number(err?.status) || 500;
    const messages = {
      400: 'A solicitação de análise é inválida.',
      401: 'A chave da API Gemini é inválida ou expirou.',
      403: 'A chave da API Gemini não tem permissão para usar este modelo.',
      429: 'Limite de uso do Gemini atingido. Aguarde e tente novamente.',
      503: 'Serviço de IA temporariamente sobrecarregado. Tente novamente.',
    };
    return { status: status >= 400 && status < 600 ? status : 500, data: { error: messages[status] || 'Não foi possível concluir a análise. Tente novamente.' } };
  }
}
