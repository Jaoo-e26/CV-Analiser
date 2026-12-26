# CV Analyzer

An AI-powered web app that reviews a resume and, optionally, compares it with a job description. It returns structured feedback on strengths, gaps, ATS-relevant keywords, and practical improvements.

> **Try the app:** [cvanalyzer-gray.vercel.app](https://cvanalyzer-gray.vercel.app/) · **Source:** [Jaoo-e26/CV-Analiser](https://github.com/Jaoo-e26/CV-Analiser)

## Features

- Upload a PDF resume (up to 10 MB) or paste resume text.
- Extract selectable text from PDFs in the browser with pdf.js. Scanned/image-only PDFs need manual text input.
- Optionally add a job description for a more targeted comparison.
- Get a structured Markdown analysis: summary, strengths, gaps and risks, relevant keywords, improvement suggestions, and an alignment estimate when a job description is provided.
- Copy the analysis, download it as a Markdown file, or start a new analysis.
- Responsive dark interface with accessible labels, status announcements, visible focus, and in-form error messages.

The alignment score is an AI-generated heuristic, not an objective measurement or hiring decision. Review suggestions and verify that they accurately reflect the resume.

## How it works

1. The browser extracts text from a PDF or accepts pasted text.
2. The client sends the resume and optional job description to `POST /api/analyze`.
3. A Vercel serverless function calls the Gemini API using a server-side environment variable.
4. The app renders the returned Markdown analysis.

The resume text is sent to Google Gemini for analysis. Do not submit information you are not comfortable sending to that service.

## Tech stack

| Area | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| AI | Google Gemini API (`gemini-3.5-flash-lite`) |
| PDF text extraction | pdf.js (`pdfjs-dist`) |
| Markdown rendering | `react-markdown` |
| API | Vercel serverless function |
| Tests | Node.js built-in test runner |

## Run locally

### Requirements

- Node.js 20 or later (use a version supported by the current Vite release).
- npm.
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
- Vercel CLI for local serverless API routes.

### Setup

```bash
git clone https://github.com/Jaoo-e26/CV-Analiser.git
cd CV-Analiser
npm install
```

Create a `.env` file in the project root. Keep this file private and out of version control:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Start the app and API route locally with Vercel CLI:

```bash
npx vercel dev
```

Running only `npm run dev` starts Vite; it does not provide the `/api/analyze` serverless function.

### Checks

```bash
npm test
npm run lint
npm run build
```

## Deploy to Vercel

1. Import the repository into Vercel.
2. Add `GEMINI_API_KEY` as a secret environment variable for **Production** and **Preview** (and Development if needed).
3. Deploy. Redeploy after changing environment variables so the function receives the updated configuration.

Never use a `VITE_`-prefixed variable for the Gemini key: Vite exposes those values to browser code. If a key was ever included in a client bundle or otherwise exposed, revoke it in Google AI Studio and replace it with a new key.

## Project structure

```text
api/
├── _analyzer.js             # Input validation, prompt, and Gemini API request
└── analyze.js               # POST /api/analyze serverless handler
src/
├── components/
│   └── ResumeForm.jsx       # Resume and job description form
├── services/
│   ├── analyzeResume.js     # Client request to /api/analyze
│   ├── extractPdfText.js    # Browser-side PDF text extraction
│   └── validatePdfFile.js   # PDF upload validation
├── App.jsx                  # App state and analysis results
├── App.css                  # App-specific styles
└── index.css                # Global styles
tests/
├── analyzer.test.js         # API validation and analysis tests
└── validatePdfFile.test.js  # PDF validation tests
```

## Roadmap

- [ ] Save analysis history.
- [ ] Support DOCX resumes.
- [ ] Export analysis as PDF.

## Author

Developed by **João Emanuel** as a portfolio project.

- [GitHub profile](https://github.com/Jaoo-e26)
- [Repository](https://github.com/Jaoo-e26/CV-Analiser)
- [Live app](https://cvanalyzer-gray.vercel.app/)

---

# Analisador de Currículo (Português)

Aplicação web com IA para analisar currículos e, opcionalmente, compará-los com uma descrição de vaga. O app retorna feedback organizado sobre pontos fortes, lacunas, palavras-chave relevantes para ATS e melhorias práticas.

## Recursos

- Envie um currículo em PDF (até 10 MB) ou cole o texto.
- Extraia texto selecionável de PDFs no navegador com pdf.js. PDFs escaneados ou compostos apenas por imagens precisam de entrada manual de texto.
- Adicione uma descrição de vaga opcional para uma comparação direcionada.
- Receba análise em Markdown com resumo, pontos fortes, lacunas e riscos, palavras-chave, sugestões e estimativa de alinhamento quando houver vaga.
- Copie a análise, baixe como Markdown ou inicie uma nova análise.
- Interface responsiva com labels acessíveis, avisos de estado, foco visível e erros apresentados no formulário.

A pontuação de alinhamento é uma estimativa heurística gerada por IA, não uma medida objetiva nem uma decisão de contratação. Revise as sugestões e confirme se refletem corretamente o currículo.

## Como funciona

1. O navegador extrai texto do PDF ou recebe texto colado.
2. O cliente envia o currículo e a vaga opcional para `POST /api/analyze`.
3. Uma função serverless da Vercel chama a API Gemini usando uma variável de ambiente protegida no servidor.
4. O app exibe a análise em Markdown.

O texto do currículo é enviado ao Google Gemini para análise. Não envie informações que você não queira compartilhar com esse serviço.

## Tecnologias

| Área | Tecnologia |
|---|---|
| Frontend | React, Vite, JavaScript |
| IA | Google Gemini API (`gemini-3.5-flash-lite`) |
| Extração de PDF | pdf.js (`pdfjs-dist`) |
| Markdown | `react-markdown` |
| API | Função serverless da Vercel |
| Testes | Test runner nativo do Node.js |

## Executar localmente

### Requisitos

- Node.js 20 ou posterior (use uma versão compatível com a versão atual do Vite).
- npm.
- Chave da Gemini API criada no [Google AI Studio](https://aistudio.google.com/apikey).
- Vercel CLI para executar rotas serverless localmente.

### Instalação

```bash
git clone https://github.com/Jaoo-e26/CV-Analiser.git
cd CV-Analiser
npm install
```

Crie um arquivo `.env` na raiz do projeto. Mantenha-o privado e fora do controle de versão:

```env
GEMINI_API_KEY=sua_chave_gemini
```

Inicie o app e a rota da API com a Vercel CLI:

```bash
npx vercel dev
```

Executar apenas `npm run dev` inicia o Vite, mas não disponibiliza a função serverless `/api/analyze`.

### Verificações

```bash
npm test
npm run lint
npm run build
```

## Publicar na Vercel

1. Importe o repositório na Vercel.
2. Adicione `GEMINI_API_KEY` como segredo nos ambientes **Production** e **Preview** (e Development, se necessário).
3. Faça o deploy. Após alterar variáveis de ambiente, gere um novo deploy para que a função receba a configuração atualizada.

Nunca use o prefixo `VITE_` na chave Gemini: o Vite expõe essas variáveis ao código do navegador. Se uma chave já foi incluída no bundle do cliente ou exposta de outra forma, revogue-a no Google AI Studio e substitua-a por uma nova.

## Estrutura do projeto

```text
api/
├── _analyzer.js             # Validação, prompt e chamada à API Gemini
└── analyze.js               # Função serverless POST /api/analyze
src/
├── components/
│   └── ResumeForm.jsx       # Formulário de currículo e descrição da vaga
├── services/
│   ├── analyzeResume.js     # Chamada do cliente para /api/analyze
│   ├── extractPdfText.js    # Extração de PDF no navegador
│   └── validatePdfFile.js   # Validação do PDF enviado
├── App.jsx                  # Estado do app e resultado da análise
├── App.css                  # Estilos específicos do app
└── index.css                # Estilos globais
tests/
├── analyzer.test.js         # Testes de validação e análise da API
└── validatePdfFile.test.js  # Testes da validação de PDF
```

## Próximas melhorias

- [ ] Salvar histórico das análises.
- [ ] Dar suporte a currículos DOCX.
- [ ] Exportar a análise em PDF.

## Autor

Desenvolvido por **João Emanuel** como projeto de portfólio.

- [Perfil no GitHub](https://github.com/Jaoo-e26)
- [Repositório](https://github.com/Jaoo-e26/CV-Analiser)
- [Aplicação online](https://cvanalyzer-gray.vercel.app/)
