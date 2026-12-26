# AI Resume Analyzer

Uma aplicação web com IA para analisar currículos e gerar feedback estruturado e acionável. Construída com React e Google Gemini API, como projeto de portfólio focado em frontend e integração com IA.

Envie o currículo em PDF ou cole o texto, opcionalmente adicione a descrição de uma vaga e receba uma análise com pontos fortes, lacunas, palavras-chave para ATS e sugestões de melhoria.

---

## Melhorias implementadas

- **Chave da API protegida no servidor:** a chamada ao Gemini saiu do navegador. O frontend chama `/api/analyze`, uma função serverless (Vercel) que usa `GEMINI_API_KEY` fora do bundle do cliente.
- **Erros mais claros:** mensagens específicas para limite de uso, configuração da chave, falha de rede, entrada inválida e resposta vazia.
- **Experiência de envio mais robusta:** validação de PDF (tipo, tamanho, arquivo vazio, PDF escaneado sem texto), status do arquivo com tamanho, possibilidade de remover o arquivo e mensagens na tela em vez de `alert()`.
- **Análise estruturada:** prompt fixo gerando seções de resumo, pontos fortes, lacunas/riscos, palavras-chave, sugestões e pontuação de alinhamento (somente quando há vaga), com aviso de que a pontuação é estimativa heurística.
- **Controles do usuário:** copiar resultado, baixar `.md` e iniciar uma nova análise.
- **Acessibilidade:** labels com `htmlFor`, estados `aria-live`, `role="alert"`, foco visível, `aria-describedby` e botões com estados claros.
- **Testes automatizados:** testes em `tests/` usando `node --test` para validação de entrada, prompt, tratamento de erros e validação de PDF.

---

## Features

- **PDF and text input:** upload a PDF or paste resume content manually.
- **Browser-based PDF extraction:** extracts text from PDF files using pdf.js.
- **Job description comparison:** optionally provide a job posting for a more targeted analysis.
- **AI-generated feedback:** uses the Gemini API to identify strengths, gaps, relevant keywords, and improvement suggestions.
- **ATS-oriented suggestions:** highlights keywords that may be relevant to applicant tracking systems.
- **Formatted results:** renders the AI response as Markdown for easier reading.
- **Responsive interface:** custom dark visual theme designed for different screen sizes.

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Generative AI | Google Gemini API (`gemini-2.5-flash`) |
| PDF processing | pdf.js |
| Markdown rendering | react-markdown |
| Styling | Custom CSS |
| Deployment | Vercel |

## How It Works

1. The user uploads a PDF or pastes resume text.
2. When a PDF is uploaded, pdf.js extracts its text directly in the browser.
3. The user can optionally paste a job description to provide context.
4. The browser sends the input to `/api/analyze`.
5. The serverless function calls the Gemini API and returns the structured analysis, displayed as Markdown.

## Run Locally

### Prerequisites

- Node.js 18 or later.
- npm.
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

### Installation

```bash
git clone https://github.com/Jaoo-e26/CV-Analiser.git
cd CV-Analiser
npm install
```

Create a `.env` file in the project root with the **server-side** key:

```env
GEMINI_API_KEY=your_api_key_here
```

Para rodar o serverless localmente com a mesma experiência da Vercel:

```bash
npm install -g vercel
vercel dev
```

Ou rode apenas o frontend com `npm run dev`; nesse caso a rota `/api/analyze` precisa estar servida por `vercel dev` ou pelo deploy na Vercel.

Run tests:

```bash
npm test
```

## Deployment

Ao fazer deploy na Vercel:

1. Importe o repositório.
2. Configure `GEMINI_API_KEY` nas variáveis de ambiente do projeto.
3. Remova a variável antiga `VITE_GEMINI_API_KEY` para não deixar a chave exposta no frontend.
4. Deploy.

## Project Structure

```text
api/
├── _analyzer.js             # Lógica reutilizável da análise e chamada ao Gemini
└── analyze.js               # Função serverless POST /api/analyze
src/
├── components/
│   └── ResumeForm.jsx       # Resume and job description input
├── services/
│   ├── analyzeResume.js     # Chama o endpoint /api/analyze
│   ├── extractPdfText.js    # Client-side PDF text extraction
│   └── validatePdfFile.js   # Validação de PDF no cliente
├── App.jsx                  # Main application logic and state
└── App.css                  # Application styles
tests/
├── analyzer.test.js         # Testes da validação, prompt e erros do servidor
└── validatePdfFile.test.js  # Testes de validação de PDF
```

## Security Considerations

A chave da API Gemini fica somente no servidor (`GEMINI_API_KEY`). O frontend nunca recebe a chave. Configure restrições e limites de uso em Google AI Studio e na Vercel. Se você já publicou uma chave com prefixo `VITE_`, revogue-a e gere outra.

## Future Improvements

- [ ] Save analysis history.
- [ ] Support DOCX resume uploads.
- [ ] Export analysis results as PDF.

## Author

Developed by **João Emanuel** as a portfolio project.

- [GitHub profile](https://github.com/Jaoo-e26)
- [Project repository](https://github.com/Jaoo-e26/CV-Analiser)
- [Live application](https://cvanalyzer-gray.vercel.app/)
