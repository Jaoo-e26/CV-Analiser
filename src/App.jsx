import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import ResumeForm from './components/ResumeForm';
import { analyzeResume } from './services/analyzeResume';
import './App.css';

const ERROR_MESSAGES = {
  INVALID_INPUT: 'Revise o currículo enviado: ele está vazio ou excede o tamanho permitido.',
  CONFIG_ERROR: 'O serviço de IA não está configurado corretamente. Verifique a variável GEMINI_API_KEY no servidor.',
  RATE_LIMIT: 'O limite de uso do serviço foi atingido. Aguarde alguns instantes e tente novamente.',
  NETWORK_ERROR: 'Não foi possível conectar ao serviço. Verifique sua internet e tente novamente.',
  EMPTY_RESPONSE: 'A IA respondeu sem conteúdo utilizável. Tente novamente.',
};

function getErrorMessage(err) {
  if (err?.status === 401 || err?.status === 403) {
    return ERROR_MESSAGES.CONFIG_ERROR;
  }
  if (err?.status === 429) {
    return ERROR_MESSAGES.RATE_LIMIT;
  }
  if (err?.status === 400) {
    return ERROR_MESSAGES.INVALID_INPUT;
  }
  if (err?.code === 'EMPTY_RESPONSE') {
    return ERROR_MESSAGES.EMPTY_RESPONSE;
  }
  if (err instanceof TypeError) {
    return ERROR_MESSAGES.NETWORK_ERROR;
  }
  return 'Não foi possível concluir a análise agora. Tente novamente em alguns segundos.';
}

function App() {
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [analysisKey, setAnalysisKey] = useState(0);

  const handleAnalyze = async (data) => {
    setLoading(true);
    setError('');
    setResult('');
    setCopyStatus('');

    try {
      const analysis = await analyzeResume(data);
      setResult(analysis);
      setAnalysisKey((key) => key + 1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopyStatus('Análise copiada para a área de transferência.');
    } catch {
      setCopyStatus('Não foi possível copiar automaticamente. Selecione o texto manualmente.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([result], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'analise-curriculo.md';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setResult('');
    setError('');
    setCopyStatus('');
  };

  return (
    <div className="app">
      <header>
        <p className="eyebrow">// Triagem automatizada de currículo</p>
        <h1>Analisador de Currículo</h1>
        <p className="intro">Envie um PDF ou cole o texto do currículo e, se quiser, a descrição de uma vaga.</p>
      </header>

      <ResumeForm onAnalyze={handleAnalyze} loading={loading} />

      {loading && (
        <p className="loading" role="status" aria-live="polite">
          Lendo o currículo e preparando a análise...
        </p>
      )}

      {error && (
        <div className="result-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setError('')}>Fechar aviso</button>
        </div>
      )}

      {result && (
        <section className="result-section" aria-labelledby="result-title">
          <div className="result-header">
            <h2 id="result-title">Resultado da análise</h2>
            <div className="result-actions">
              <button type="button" onClick={handleCopy}>Copiar</button>
              <button type="button" onClick={handleDownload}>Baixar .md</button>
              <button type="button" onClick={handleReset}>Nova análise</button>
            </div>
          </div>

          {copyStatus && (
            <p className="copy-status" role="status" aria-live="polite">
              {copyStatus}
            </p>
          )}

          <article className="result-card" key={analysisKey}>
            <ReactMarkdown>{result}</ReactMarkdown>
          </article>
        </section>
      )}
    </div>
  );
}

export default App;
