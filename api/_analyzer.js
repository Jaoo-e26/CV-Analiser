const MODEL = 'gemini-3.5-flash-lite';
const MAX_INPUT_LENGTH = 20000;

export const SYSTEM_PROMPT = `Você é um analista de currículos.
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

  if (resumeText.length < 40) {
    return { error: 'Envie um currículo com pelo menos 40 caracteres.' };
  }

  if (resumeText.length > MAX_INPUT_LENGTH || jobText.length > MAX_INPUT_LENGTH) {
    return { error: `O texto deve ter no máximo ${MAX_INPUT_LENGTH} caracteres.` };
  }

  return { resumeText, jobText };
}

export function buildPrompt({ resumeText, jobText }) {
  if (jobText) {
    return `${SYSTEM_PROMPT}\n\nCurrículo:\n${resumeText}\n\nDescrição da vaga:\n${jobText}`;
  }

  return `${SYSTEM_PROMPT}\n\nCurrículo:\n${resumeText}`;
}

export async function callGemini(prompt, apiKey, fetchImpl = fetch) {
  if (!apiKey) {
    return { status: 500, data: { error: 'GEMINI_API_KEY não está configurada no servidor.' } };
  }

  const response = await fetchImpl(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 2048,
        },
      }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const mappings = {
      400: 'A solicitação de análise é inválida.',
      401: 'A chave da API Gemini é inválida ou foi expirada.',
      403: 'A chave da API Gemini não tem permissão para usar este modelo.',
      429: 'O limite de uso da API Gemini foi atingido. Tente novamente em alguns segundos.',
      503: 'O serviço de IA está temporariamente sobrecarregado. Tente novamente em alguns segundos.',
    };
    return {
      status: response.status,
      data: { error: mappings[response.status] || `Falha na API Gemini: ${response.status}` },
    };
  }

  const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text).filter(Boolean).join('')?.trim();

  if (!text) {
    return { status: 502, data: { error: 'A IA respondeu sem conteúdo utilizável. Tente novamente.' } };
  }

  return { status: 200, data: { analysis: text } };
}

export async function handleAnalyzeRequest(body, apiKey, fetchImpl = fetch) {
  const validation = validateAnalysisInput(body);
  if (validation.error) {
    return { status: 400, data: { error: validation.error } };
  }

  const prompt = buildPrompt(validation);
  return callGemini(prompt, apiKey, fetchImpl);
}
