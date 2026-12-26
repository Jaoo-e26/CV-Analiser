import { handleAnalyzeRequest } from './_analyzer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const result = await handleAnalyzeRequest(req.body, process.env.GEMINI_API_KEY);
    return res.status(result.status).json(result.data);
  } catch (err) {
    console.error('Erro inesperado na análise:', err?.message || 'unknown');
    return res.status(500).json({ error: 'Erro interno ao processar a análise.' });
  }
}
