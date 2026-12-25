# AI Resume Analyzer

An AI-powered web application that analyzes resumes and provides structured, actionable feedback. Built with React and the Google Gemini API as a portfolio project focused on frontend development and AI integration.

Upload a resume as a PDF or paste its text, optionally add a job description, and receive feedback about strengths, improvement areas, relevant keywords, and potential ATS alignment.

<p align="center">
  <a href="https://cvanalyzer-gray.vercel.app/"><strong>🚀 Try the live demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Jaoo-e26/CV-Analiser"><strong>View source code</strong></a>
</p>

---

## Features

- **PDF and text input:** upload a PDF or paste resume content manually.
- **Browser-based PDF extraction:** extracts text from PDF files using pdf.js; no application backend is required.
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
4. The application sends the input to the Gemini API with a structured analysis prompt.
5. The generated feedback is displayed in a formatted results panel.

## Run Locally

### Prerequisites

- Node.js 18 or later.
- npm.
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

### Installation

Clone the repository and install its dependencies:

```bash
git clone https://github.com/Jaoo-e26/CV-Analiser.git
cd CV-Analiser
npm install
```

Create a `.env` file in the project root:

```env
VITE_GEMINI_API_KEY=your_api_key_here
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown by Vite (typically `http://localhost:5173`).

## Deployment

The application is deployed on [Vercel](https://vercel.com/).

To deploy your own instance:

1. Import the repository into Vercel.
2. Configure the `VITE_GEMINI_API_KEY` environment variable in the project settings.
3. Deploy the application.

## Project Structure

```text
src/
├── components/
│   └── ResumeForm.jsx       # Resume and job description input
├── services/
│   ├── analyzeResume.js     # Gemini API integration
│   └── extractPdfText.js    # Client-side PDF text extraction
├── App.jsx                  # Main application logic and state
└── App.css                  # Application styles
```

## Security Considerations

This is a portfolio and learning project. The Gemini API key is configured in the frontend through a Vite environment variable. **Frontend environment variables prefixed with `VITE_` are included in the client bundle and must not be treated as secrets.**

For a production application, route Gemini API requests through a backend service and keep the API key on the server. Configure API key restrictions and usage limits in Google AI Studio.

## Future Improvements

- [ ] Add a backend proxy to protect the API key.
- [ ] Save analysis history.
- [ ] Support DOCX resume uploads.
- [ ] Export analysis results as PDF.

## Author

Developed by **João Emanuel** as a portfolio project.

- [GitHub profile](https://github.com/Jaoo-e26)
- [Project repository](https://github.com/Jaoo-e26/CV-Analiser)
- [Live application](https://cvanalyzer-gray.vercel.app/)
