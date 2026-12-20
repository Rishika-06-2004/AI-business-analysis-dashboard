# AI Business Analysis Dashboard

A full-stack project with a Next.js dashboard and a FastAPI-backed AI Business Assistant. The assistant accepts a PDF, CSV, or Excel file, extracts its text or table data, and sends the extracted content and a user's question to Google Gemini. This README describes the code that is implemented today; it does not treat planned analysis features as complete.

## Table of Contents

- [Project Overview](#project-overview)
- [Implemented Features](#implemented-features)
- [Technology Stack](#technology-stack)
- [Setup](#setup)
- [Using the Assistant](#using-the-assistant)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Security and Limitations](#security-and-limitations)
- [Not Yet Implemented](#not-yet-implemented)

## Project Overview

The project provides a browser interface for uploading a business file and asking questions about its extracted contents. The frontend sends the file to FastAPI, keeps the returned `file_id` and a signed, expiring `file_token`, and reuses that uploaded file across the dashboard and assistant pages. The backend stores file bytes in Supabase Storage, keeps file metadata in PostgreSQL, extracts the content, and asks Gemini to answer from that content.

PostgreSQL is used for authentication and for uploaded-file metadata (`data_files`). Supabase Storage holds the uploaded file objects. `database/database.sql` also defines tables for datasets and future analysis results, but the partner-owned analysis processing is not implemented in the current API.

## Implemented Features

### Available now

- Signup and login endpoints backed by PostgreSQL, with passwords hashed using `pwdlib`.
- Password-reset request, OTP verification, and password-reset endpoints. Sending reset email requires SMTP configuration.
- File upload for PDF, CSV, XLSX, and XLS files.
- Upload validation, a default 49 MiB upload-size limit, generated UUID file IDs, Supabase Storage for file bytes, and PostgreSQL metadata.
- Signed, expiring session and file-access tokens (`SECRET_KEY`), with optional `X-File-Token` access for uploaded files.
- A dashboard endpoint that profiles the uploaded file into KPIs, summary, columns and insights, plus a responsive dashboard UI that reuses the last uploaded file.
- File reading by file ID. PDFs are extracted page by page with page numbers. CSV and Excel files return sheet names, column names, and row data.
- A chat endpoint that sends the question and extracted file content to Gemini and returns an answer.
- A chat interface that uploads files, keeps the returned file ID in client state, shows the question and attached filename separately, and displays assistant responses.
- Upload and answer loading states, friendly error messages, suggested questions, and a light/dark theme toggle.

### Present in the schema or UI, but not implemented as backend functionality

- The database schema includes dataset, quality-profile, analysis-run, insight, dashboard, report, and processing-job tables. No upload or analysis service currently populates those tables.
- Dashboard and upload sections provide interface elements, but they do not implement the partner's data profiling, statistical analysis, chart generation, KPI calculation, or report-generation pipeline.
- The chatbot sends the extracted file content to Gemini as prompt context. It does not use ChromaDB, vector search, document chunking, or a RAG index.

## Technology Stack

| Area | Technologies in the project |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Lucide icons |
| Backend | Python 3.14+, FastAPI, Pydantic, Uvicorn |
| File extraction | `pypdf`, Python `csv`, `openpyxl`, `xlrd` |
| AI | Google GenAI Python SDK (`google-genai`) |
| File storage | Supabase Storage (bucket named by `SUPABASE_STORAGE_BUCKET`) |
| Database | PostgreSQL, accessed with `psycopg` |
| Python environment | `uv` and `backend/uv.lock` |
| Frontend packages | `pnpm` and `frontend/pnpm-lock.yaml` |

## Setup

### Prerequisites

- Git and VS Code.
- Python 3.14 or newer, as required by `backend/pyproject.toml`.
- `uv` for Python dependencies.
- Node.js 20.9 or newer (the installed Next.js 16 package requires this) and `pnpm`.
- A Google AI Studio API key for real Gemini answers.
- PostgreSQL for authentication and uploaded-file metadata (`data_files`), plus a Supabase project with a Storage bucket for the uploaded files.
- `psql` or another PostgreSQL client if you need to initialize the database from the included SQL file.

### Clone and open the project

The repository URL is not recorded in the project files. Replace `<repository-url>` with the GitHub URL for your copy:

```bash
git clone <repository-url>
cd AI-business-analysis-dashboard
code .
```

If the cloned folder has a different name, use that folder name in the `cd` command.

### Configure Gemini

1. Open [Google AI Studio API keys](https://aistudio.google.com/app/apikey) and sign in with your Google account.
2. Select or create a Google AI Studio project, then create an API key.
3. Create `backend/.env` locally (or copy `backend/.env.example`).
4. Add the key to the backend environment file using the variable name expected by the code:

	 ```dotenv
	 GEMINI_API_KEY=replace-with-your-own-key
	 ```

5. The current default model is `gemini-3-flash-preview`. To override it, add an optional `GEMINI_MODEL` entry to `backend/.env`:

	 ```dotenv
	 GEMINI_MODEL=gemini-3-flash-preview
	 ```

	 If `GEMINI_MODEL` is absent, the backend uses `gemini-3-flash-preview` from `gemini_service.py`.

Keep `backend/.env` private. The root `.gitignore` ignores environment files; do not remove that protection or commit the key. Do not put the Gemini key in `frontend/.env.local`, frontend code, screenshots, or issue reports. The frontend only needs the backend URL.

### Configure the database (for authentication)

The backend reads `DATABASE_URL` and connects to PostgreSQL using `psycopg`. Add your own local connection string to `backend/.env`:

```dotenv
DATABASE_URL=postgresql://DB_USER:DB_PASSWORD@localhost:5432/DB_NAME
```

Create the database, then apply the schema from the repository root. Replace the placeholders with your local PostgreSQL database values:

```bash
psql "postgresql://DB_USER:DB_PASSWORD@localhost:5432/DB_NAME" -f database/database.sql
```

The schema enables PostgreSQL's `pgcrypto` extension and inserts a demo organization. Database credentials are not included in this repository. Signup, login, and password-reset routes need a working database; uploading and asking about a file currently do not.

Password reset email additionally requires Gmail SMTP credentials in `backend/.env`:

```dotenv
SMTP_EMAIL=your-sending-address@gmail.com
SMTP_APP_PASSWORD=your-gmail-app-password
```

The mail utility uses Gmail SMTP over SSL on port 465. These variables are only needed for email delivery; do not commit them.

### Configure and install the backend

From the repository root:

```bash
cd backend
uv sync
```

`uv sync` installs dependencies declared in `pyproject.toml` and locked in `uv.lock`. The backend loads `.env` when its modules start. To allow browser requests from a frontend on a different URL, set the comma-separated `FRONTEND_URLS` value in `backend/.env`; the default is `http://localhost:3000`.

### Backend environment variables

The full list read by the code:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (auth and `data_files` metadata). |
| `GEMINI_API_KEY` | Yes | Google AI Studio key for chat and analysis. |
| `SUPABASE_URL` | Yes | Supabase project URL, e.g. `https://your-project.supabase.co`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase secret/service-role key. Server-side only - never expose it to the browser. |
| `SUPABASE_STORAGE_BUCKET` | Yes | Storage bucket name for uploads (create it in Supabase → Storage). |
| `SECRET_KEY` | Yes in production | Long random string used to sign session and file tokens. Without it a public development fallback is used. |
| `FRONTEND_URLS` | Recommended | Comma-separated allowed browser origins for CORS, e.g. `https://your-frontend.vercel.app,http://localhost:3000`. Defaults to `http://localhost:3000`. |
| `GEMINI_MODEL` | No | Model name; defaults to `gemini-3-flash-preview`. |
| `GEMINI_MAX_CONTENT_CHARS` | No | Caps how much extracted file content is sent to Gemini. |
| `MAX_UPLOAD_SIZE_BYTES` | No | Upload limit; defaults to 51,380,224 bytes (49 MiB). Must be a plain positive integer. |
| `UPLOAD_RETENTION_DAYS` | No | Retention used by upload cleanup; defaults to 30 days. |
| `SMTP_EMAIL`, `SMTP_APP_PASSWORD` | No | Gmail SMTP credentials for password-reset email. |

Generate `SECRET_KEY` with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.

### Configure and install the frontend

Create `frontend/.env.local` with the backend base URL:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Install the frontend dependencies:

```bash
cd frontend
pnpm install
```

`NEXT_PUBLIC_API_URL` is a public service URL, not a secret. Never put the Gemini key in a `NEXT_PUBLIC_` variable.

### Start the application

Start the backend and frontend in separate terminals.

Terminal 1:

```bash
cd AI-business-analysis-dashboard/backend
uv run uvicorn app.main:app --reload
```

Terminal 2:

```bash
cd AI-business-analysis-dashboard/frontend
pnpm dev
```

Open the frontend at [http://localhost:3000](http://localhost:3000). The FastAPI Swagger UI is at [http://localhost:8000/docs](http://localhost:8000/docs), the OpenAPI document is at [http://localhost:8000/openapi.json](http://localhost:8000/openapi.json), and the health check is [http://localhost:8000/health](http://localhost:8000/health).

## Deployment (Vercel + Supabase)

The frontend and backend deploy as separate Vercel projects:

| Part | Vercel project | Domain | Environment |
| --- | --- | --- | --- |
| Frontend (Next.js) | `ai-business-analysis-dashboard-ktvu` | `ai-business-analysis-dashboard-ktvu.vercel.app` | `NEXT_PUBLIC_API_URL=<backend URL>` |
| Backend (FastAPI) | `ai-business-analysis-backend` | `ai-business-analysis-backend.vercel.app` | all backend variables listed above |
| Storage | Supabase | `SUPABASE_URL` | bucket named by `SUPABASE_STORAGE_BUCKET` |

Important deployment notes:

- `NEXT_PUBLIC_API_URL` is baked into the frontend at build time, so changing it requires redeploying the frontend.
- Vercel applies environment variables only to deployments created **after** the change. After editing variables, redeploy the project. This is the most common cause of "File upload is not configured correctly" even when the variables are set.
- Keep exactly one frontend and one backend project. Duplicate projects deploying the same repository make it easy to edit variables in the wrong one.
- `backend/.env` is for local development only; Vercel ignores it and uses the project's Environment Variables page.

## Using the Assistant

1. Start the backend and frontend as described above.
2. Open [http://localhost:3000/assistant](http://localhost:3000/assistant), or navigate to the assistant from the application.
3. Use the plus button to select a PDF, CSV, XLSX, or XLS file. Wait for the upload to finish and the status to show that the file is ready.
4. Enter a question and press **Send**. The browser sends the returned `file_id` and question to the backend.
5. Read the response in the assistant bubble. The filename is shown separately below the question.

The assistant reuses the file you already uploaded from the home page or dashboard (the `file_id`, `file_token` and filename are kept in `sessionStorage`), so you do not need to upload it again. If nothing was uploaded, the page asks you to attach a file first. Chat history is still held in browser component state and is not restored after a page refresh.

## Architecture

The request flow is:

1. `ChatWindow` requests a signed Storage URL from `POST /files/upload-url`, uploads the file directly to Supabase Storage, then calls `POST /files/upload-complete`. Uploading straight to Storage avoids serverless request-body limits (Vercel caps requests at about 4.5 MB).
2. FastAPI validates it, uploads the bytes to Supabase Storage, inserts metadata into the `data_files` table, and returns a UUID `file_id`, a signed `file_token`, and file metadata. The frontend keeps them in `sessionStorage` so the dashboard and assistant can reuse them.
3. When a question is sent, the frontend posts the ID, the question, and the `X-File-Token` header to `POST /chat`.
4. `ensure_file_access` accepts a valid file token or the owning user; the chat route then reads the file (metadata from PostgreSQL, bytes from Supabase Storage).
5. The chat route passes the extracted content and question to the Gemini service.
6. The Gemini service constructs a grounded prompt and returns an answer. The API key remains in the backend environment.

Important files and folders:

| Path | Purpose |
| --- | --- |
| `frontend/app/` | Next.js pages, including `/assistant`, `/dashboard`, and authentication screens. |
| `frontend/app/full_dashboard/page.tsx` | Full-dashboard route that renders the dashboard page. |
| `frontend/components/assistant/chat-window.tsx` | File selection/upload state, question submission, loading and error states, and message list. |
| `frontend/components/assistant/chat-message.tsx` | Separate user and assistant bubbles, including the user's attached filename. |
| `frontend/components/assistant/suggested-prompts.tsx` | Suggested question buttons. |
| `frontend/lib/api.ts` | API base URL, JSON and multipart requests, upload helper, chat helper, and friendly API errors. |
| `backend/app/main.py` | FastAPI app, CORS configuration, health/root handlers, and router registration. |
| `backend/app/routes/uploads.py` | `POST /files/upload`, `/files/upload-url`, and `/files/upload-complete` endpoints and upload error-to-HTTP mapping. |
| `backend/app/services/file_storage.py` | Extension/size/content checks, Supabase Storage upload/download, PostgreSQL metadata, and retention cleanup. |
| `backend/app/services/file_access.py` | Signed file-token and owner checks for uploaded files. |
| `backend/app/services/file_reader.py` | PDF, CSV, XLSX, and XLS extraction into page or sheet/row structures. |
| `backend/app/routes/chat.py` | `POST /chat`, service orchestration, and HTTP error mapping. |
| `backend/app/services/gemini_service.py` | Gemini model/key configuration, prompt creation, answer generation, and sanitized diagnostics. |
| `backend/app/routes/auth.py`, `backend/app/schemas/auth.py` | Signup, login, and password-reset API and request schemas. |
| `backend/app/connection.py` | PostgreSQL connection from `DATABASE_URL`. |
| `backend/app/utils/security.py`, `backend/app/utils/email.py` | Password/OTP helpers and Gmail SMTP email delivery. |
| `backend/pyproject.toml`, `backend/uv.lock` | Python requirements and resolved dependency lock. |
| `database/database.sql` | PostgreSQL schema for accounts and planned file/dataset/analysis/report features. |

The upload route stores file bytes in the configured Supabase Storage bucket and inserts metadata into the `data_files` table. Storage and database access use `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` on the server; the service-role key never reaches the browser.

## API Reference

Use Swagger UI at `/docs` for interactive requests. The backend currently exposes these routes:

| Method and path | Request | Purpose |
| --- | --- | --- |
| `GET /` | None | Basic backend status message. |
| `GET /health` | None | Health response. |
| `POST /auth/signup` | JSON: name, email, gender, country, password, and optional organization fields. | Create a user and optionally an organization. |
| `POST /auth/login` | JSON: `email`, `password`. | Verify credentials and return profile fields plus a signed session token (`access_token`). |
| `POST /auth/forgot-password` | JSON: `email`. | Create and email a password-reset OTP. Requires SMTP configuration. |
| `POST /auth/verify-reset-otp` | JSON: `email`, `otp`. | Verify the reset OTP. |
| `POST /auth/reset-password` | JSON: `email`, `otp`, `new_password`. | Set a new password after OTP validation. |
| `POST /files/upload` | Multipart form field named `file`. | Validate and store a supported file through the backend; returns its file ID. |
| `POST /files/upload-url` | JSON: `filename`. | Return a signed Supabase Storage upload URL so the browser can upload directly. |
| `POST /files/upload-complete` | JSON: `file_id`, `filename`, optional `organization_id`. | Verify the stored object and record its metadata; returns the file ID and token. |
| `POST /chat` | JSON: `file_id`, `question`, optional `X-File-Token` header. | Read the file, ask Gemini, and return the answer. |
| `GET /dashboard/{file_id}` | Path: file ID, optional `X-File-Token` header. | Profile the uploaded file into KPIs, summary, columns, and insights. |

### Upload a file

Request:

```bash
curl -X POST http://localhost:8000/files/upload \
	-F "file=@./sample.csv"
```

Successful response (`201 Created`):

```json
{
	"file_id": "<generated-uuid>",
	"filename": "sample.csv",
	"file_type": "csv",
	"status": "uploaded",
	"size_bytes": 42,
	"file_token": "<signed-expiring-token>"
}
```

The accepted file types are `.pdf`, `.csv`, `.xlsx`, and `.xls`. Unsupported extensions return `415`; content that does not match its extension or an empty file returns `400`; a file over the configured limit returns `413`.

### Ask about an uploaded file

Use the `file_id` from the upload response:

```bash
curl -X POST http://localhost:8000/chat \
	-H "Content-Type: application/json" \
	-d '{"file_id":"<generated-uuid>","question":"What information is in this file?"}'
```

Successful response (`200 OK`):

```json
{
	"file_id": "<generated-uuid>",
	"answer": "The answer based on the extracted file content."
}
```

Chat errors include `400` for an invalid file ID, `404` for a missing file, `422` for an empty question or unreadable file, `503` when Gemini is not configured, and `502` when Gemini cannot generate an answer.

## Testing

Run the backend tests from the repository root. They mock Supabase Storage, the database, and Gemini, so no real credentials or network access are needed:

```bash
uv run --project backend python -m unittest discover -s backend -p "test_*.py" -v
```

Run frontend checks from the repository root:

```bash
pnpm --dir frontend lint
pnpm --dir frontend build
```

Current results:

| Check | Result |
| --- | --- |
| Backend test suite | 35 passed, 6 subtests passed. |
| Next.js production build | Passed. |
| Mobile layout (320/360/390px) | Every dashboard view checked with a headless browser; no horizontal overflow. |
| Browser upload | Verified against the deployed API (`201 Created`). |

The standalone `backend/test_gemini.py` makes a real Gemini API request. Run it only when you intentionally want to test live API access and incur any applicable API usage.

## Security and Limitations

- **Keep Gemini credentials private.** `GEMINI_API_KEY` is read by the backend service. Never expose it through a `NEXT_PUBLIC_` variable, frontend source, or a committed `.env` file. The repository ignores environment files.
- **Authentication is still evolving.** Signup and login verify credentials and return a signed, expiring session token, and uploaded files can be protected with a signed `X-File-Token`. Upload and chat accept optional authentication, and file ownership is enforced when metadata exists. Set a strong `SECRET_KEY`; without it, tokens are signed with a public development fallback. Tokens are bearer secrets - anyone holding one can access that file until it expires (24 hours by default).
- **Storage access relies on the service-role key.** Uploads live in Supabase Storage and metadata in PostgreSQL. `SUPABASE_SERVICE_ROLE_KEY` bypasses row-level security, so keep it server-side only. A retention helper (`UPLOAD_RETENTION_DAYS`, default 30) can purge old uploads, but it must be scheduled to run.
- **There is a 49 MiB upload cap by default.** It can be changed with `MAX_UPLOAD_SIZE_BYTES`. A higher upload limit does not mean the complete file will fit in Gemini's context.
- **Whole-file context is sent to Gemini.** The current reader extracts the file and serializes the resulting content into one prompt. There is no truncation, token budgeting, chunk retrieval, or ChromaDB index. Large spreadsheets or PDFs can exceed model context limits or use substantial tokens.
- **PDF extraction is text-only.** Scanned/image-only PDFs have no OCR path. Encrypted PDFs are rejected by the reader.
- **Spreadsheet values may be incomplete.** XLSX is read in `data_only` mode, so formula cells depend on cached workbook values. Spreadsheet extraction is for chatbot context, not analysis or calculation guarantees.
- **Gemini availability and quota are external.** The service logs model name, HTTP status, and provider status without logging the API key or raw provider message. A `503 UNAVAILABLE` can indicate temporary model/service capacity; `401`/`403` commonly indicate credential or permission issues, and `429` indicates quota/rate limiting.
- **Chat is temporary.** Messages and the current file ID are held in frontend state and are not persisted as chat history.
- **File contents leave the application server for inference.** The extracted content is sent to Google's Gemini API to generate answers. Do not upload data unless permitted by your organization's privacy and data-handling rules.

## Not Yet Implemented

- Organization-aware file access (files are protected per file token or owner, not per organization).
- The partner's file-analysis pipeline, including profiling, statistical calculations, KPIs, charts, anomaly detection, recommendations, and reports. Database tables and UI concepts do not mean these functions are implemented.
- PDF OCR, chunking, embeddings, ChromaDB/vector retrieval, or other large-document context management.
- Persistent conversations, answer citations, and source-page highlighting.
- Automated browser tests for a complete upload-to-chat interaction.

## Contributing and Git

Keep `.env` files, database credentials, SMTP credentials, API keys, and uploaded business files out of commits. Do not commit or push changes without review. Use pull requests to separate chatbot work from partner-owned analysis features.
