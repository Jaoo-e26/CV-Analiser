const ANALYSIS_ENDPOINT = '/api/analyze';
const MAX_RETRIES = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestAnalysis(payload) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(ANALYSIS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const error = new Error(data.error || `Falha na API: ${response.status}`);
        error.status = response.status;
        throw error;
      }

      if (!data.analysis || !data.analysis.trim()) {
        const error = new Error('A análise retornou uma resposta vazia.');
        error.code = 'EMPTY_RESPONSE';
        throw error;
      }

      return data.analysis;
    } catch (err) {
      lastError = err;
      const isRetryable = err.status === 503 || err.status === 429;
      if (!isRetryable || attempt === MAX_RETRIES) {
        throw err;
      }

      await sleep(attempt * 1500);
    }
  }

  throw lastError;
}

export async function analyzeResume({ resumeText, jobText }) {
  return requestAnalysis({ resumeText, jobText });
}
