# Hireer

Hireer is an AI-assisted recruitment analytics prototype built with FastAPI, React, Python, scikit-learn, and SQLite. It creates job records, parses PDF, DOCX, and TXT resumes, detects skills, calculates explainable match scores, and can optionally generate candidate insights through an OpenAI-compatible chat-completions endpoint.

The matching score is advisory only. It is not a measure of job success and must not be used for automatic hiring or rejection.

## Features

- Create and manage job descriptions
- Upload and analyse PDF, DOCX, and TXT resumes
- Extract candidate contact details and recognise technical skills
- Rank candidates using textual similarity and required-skill overlap
- Inspect matched and missing skills
- Generate evidence-based summaries and interview questions with an optional LLM
- Store jobs and candidates in local SQLite data
- React dashboard with overview, jobs, analytics, uploads, and candidate details

## First-time setup

Run all setup commands from the project root.

### 1. Create a Python environment

Windows PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 2. Install Python dependencies

```powershell
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

### 3. Configure environment variables

Windows:

```powershell
Copy-Item .env.example .env
```

The default `.env.example` configures SQLite and a local Llama-compatible endpoint:

```dotenv
LLM_API_KEY=
LLM_BASE_URL=http://localhost:11434/v1
LLM_MODEL=llama3.1
DATABASE_URL=sqlite:///./hireer.db
```

The LLM variables are optional. The application also works without an LLM. Do not commit `.env`.

### 4. Install frontend dependencies

```powershell
cd frontend
npm install
cd ..
```

## Run the application

Start the backend and frontend in separate terminals.

### Terminal 1: Start FastAPI

Activate the Python environment, then run:

```powershell
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### Terminal 2: Start React

```powershell
cd frontend
npm run dev
```

Open http://localhost:5173.

Vite proxies `/api` requests to FastAPI on port 8000. No additional CORS configuration is required during local development.

## Optional Streamlit interface

With the FastAPI backend running, you can use the older Streamlit interface instead of, or alongside, the React frontend:

```powershell
streamlit run app.py
```

Open the local URL printed in the terminal, normally http://localhost:8501.

## Using the application

1. Open http://localhost:5173.
2. Create a job and enter a title, job description, and comma-separated required skills.
3. Open resume upload and select the job.
4. Enter a candidate name or leave it blank for automatic name detection.
5. Upload a PDF, DOCX, or TXT resume.
6. Open candidate analysis to review the overall score, skill overlap, matched skills, missing skills, and detailed analysis.
7. Optionally generate an LLM-assisted explanation.

Scanned or image-only PDFs are not supported unless they contain extractable text.

## Optional LLM configuration

Hireer uses an OpenAI-compatible `/chat/completions` endpoint.

### Local Ollama-compatible server

Start your local server and configure `.env`:

```dotenv
LLM_API_KEY=
LLM_BASE_URL=http://localhost:11434/v1
LLM_MODEL=llama3.1
```

### Hosted provider

```dotenv
LLM_API_KEY=your-api-key
LLM_BASE_URL=https://provider.example/v1
LLM_MODEL=provider-model-name
```

Restart the backend after changing `.env`. The resume and job description are sent to the configured endpoint, so use only authorised or consented data.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | Check API health |
| `GET` | `/jobs` | List jobs |
| `POST` | `/jobs` | Create a job |
| `GET` | `/jobs/{job_id}` | Get a job |
| `GET` | `/jobs/{job_id}/candidates` | List candidates ranked for a job |
| `POST` | `/jobs/{job_id}/candidates` | Upload and analyse a resume |
| `GET` | `/candidates/{candidate_id}/analysis` | Get matching details |
| `POST` | `/candidates/{candidate_id}/insight` | Generate an optional LLM insight |

## Matching method

The displayed score is calculated as:

```text
overall score = 60% x TF-IDF cosine similarity
              + 40% x required-skill overlap
```

Skill overlap is calculated by comparing detected resume skills with the skills declared in the job:

```text
skill overlap = matched required skills / total required skills
```

This is a transparent heuristic, not a trained prediction of hiring success or candidate performance.

## Database

By default, the application uses:

```text
hireer.db
```

To use another SQLAlchemy-compatible database, set `DATABASE_URL` in `.env`. SQLite values such as `sqlite:///./hireer.db` remain local to the project.

## Tests

Install the test runner and execute the suite:

```powershell
python -m pip install pytest
python -m pytest -q
```

## Production build

Create the React production bundle:

```powershell
cd frontend
npm run build
npm run preview
```

The preview server runs on http://localhost:4173 by default and uses the same `/api` proxy as development.

For deployment, serve the frontend through an appropriate web server or configure `VITE_API_BASE_URL` and enable CORS on FastAPI. Never expose an API key in frontend environment variables.

## Security and responsible use

- Do not commit `.env`, API keys, credentials, or private resume data.
- Use synthetic, consented, or appropriately authorised data.
- Review original resume documents and matching evidence.
- Do not infer protected characteristics or use the score for automatic rejection.
- Keep a human in the hiring and decision-making process.
- The included database can contain personal data and should be treated as sensitive.

## License

Add a license file before publishing this project as open source.
