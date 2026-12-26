export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const { resumeText = '', jobText = '' } = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY não está configurada no servidor.' });
    }
    if (typeof resumeText !== 'string' || resumeText.trim().length < 40 || resumeText.length > 20000 || typeof jobText !== 'string' || jobText.length > 20000) {
      return res.status(400).json({ error: 'Revise o currículo e a descrição da vaga. O currículo precisa ter pelo menos 40 caracteres e cada campo no máximo 20000.' });
    }

    const model = client.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });
    const systemPrompt = `Você é um analista de currículos. Responda em português do Brasil e use esta estrutura em Markdown: ## Resumo, ## Pontos fortes, ## Lacunas e riscos, ## Palavras-chave relevantes, ## Sugestões de melhoria, ## Pontuação de alinhamento. Só dê pontuação de 0 a 100 se houver descrição da vaga; informe que é estimativa heurística, não decisão definitiva. Sem vaga, diga que não foi calculada. Seja específico e não invente qualificações.\n\nCurrículo:\n${resumeText.trim()}${jobText.trim() ? `\n\nDescrição da vaga:\n${jobText.trim()}` : ''}`;
    const result = await model.generateContent(systemPrompt);
    const analysis = result.response.text()?.trim();
    if (!analysis) return res.status(502).json({ error: 'A IA respondeu sem conteúdo utilizável. Tente novamente.' });
    return res.status(200).json({ analysis });
  } catch (err) {
    console.error('Erro inesperado na análise:', err?.status || err?.message || 'unknown');
    const status = Number(err?.status) || 500;
    const messages = {
      400: 'A solicitação de análise é inválida.',
      401: 'A chave da API Gemini é inválida ou expirou.',
      403: 'A chave da API Gemini não tem permissão para usar este modelo.',
      429: 'Limite de uso do Gemini atingido. Aguarde e tente novamente.',
      503: 'Serviço de IA temporariamente sobrecarregado. Tente novamente.',
    };
    return res.status(status >= 400 && status < 600 ? status : 500).json({ error: messages[status] || 'Não foi possível concluir a análise. Tente novamente.' });
  }
}
