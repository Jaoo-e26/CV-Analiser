import { useState, useId } from 'react';
import { extractPdfText } from '../services/extractPdfText';
import { validatePdfFile } from '../services/validatePdfFile';

function ResumeForm({ onAnalyze, loading = false, disabled = false }) {
  const [resumeText, setResumeText] = useState('');
  const [jobText, setJobText] = useState('');
  const [fileName, setFileName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [fileInputKey, setFileInputKey] = useState(0);

  const resumeId = useId();
  const jobId = useId();
  const uploadId = useId();

  const clearFile = () => {
    setFileName('');
    setFileInputKey((key) => key + 1);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validationError = validatePdfFile(file);
    if (validationError) {
      setError(validationError);
      clearFile();
      return;
    }

    setError('');
    setFileName(`${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    setExtracting(true);

    try {
      const text = await extractPdfText(file);

      if (!text.trim()) {
        setResumeText('');
        setError('Não foi possível encontrar texto no PDF. Ele pode ser uma imagem escaneada; cole o texto manualmente.');
      } else {
        setResumeText(text);
      }
    } catch (err) {
      console.error('Erro ao ler PDF:', err);
      setResumeText('');
      setError('Não foi possível ler o PDF. Verifique se ele está protegido ou cole o texto manualmente.');
    } finally {
      setExtracting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!resumeText.trim()) {
      setError('Cole o texto do currículo ou envie um PDF antes de continuar.');
      return;
    }

    onAnalyze({ resumeText, jobText });
  };

  const isBusy = extracting || loading || disabled;

  return (
    <form onSubmit={handleSubmit} aria-label="Formulário de análise de currículo">
      <div>
        <label className="field-label" htmlFor={uploadId}>
          Envie seu currículo em PDF (ou cole o texto abaixo)
        </label>
        <input
          key={fileInputKey}
          id={uploadId}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          disabled={isBusy}
          aria-describedby="pdf-help"
        />
        <p id="pdf-help" className="field-help">PDF de até 10 MB. Se o PDF for escaneado, cole o texto manualmente.</p>
        {filename ? (
          <div className="file-status">
            <span>{fileName}</span>
            <button type="button" className="link-button" onClick={clearFile} disabled={isBusy}>
              Remover arquivo
            </button>
          </div>
        ) : null}
      </div>

      <div>
        <label className="field-label" htmlFor={resumeId}>
          Ou cole o texto do seu currículo
        </label>
        <textarea
          id={resumeId}
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          rows={10}
          placeholder="Cole aqui o conteúdo do seu currículo..."
          disabled={extracting || loading}
        />
      </div>

      <div>
        <label className="field-label" htmlFor={jobId}>
          Descrição da vaga (opcional)
        </label>
        <textarea
          id={jobId}
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
          rows={6}
          placeholder="Cole aqui a vaga que você quer comparar (opcional)..."
          disabled={extracting || loading}
        />
      </div>

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <button type="submit" disabled={isBusy}>
        {loading ? 'Analisando...' : extracting ? 'Lendo PDF...' : 'Analisar currículo'}
      </button>
    </form>
  );
}

export default ResumeForm;
