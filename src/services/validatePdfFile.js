const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function validatePdfFile(file) {
  if (!file) {
    return 'Nenhum arquivo selecionado.';
  }

  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return 'Envie um arquivo PDF válido.';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `O arquivo deve ter no máximo ${MAX_FILE_SIZE_MB} MB.`;
  }

  if (file.size === 0) {
    return 'O arquivo PDF está vazio.';
  }

  return null;
}
