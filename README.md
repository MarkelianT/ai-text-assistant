# AI Text Assistant

Full-stack AI text tool that summarizes, rewrites, explains, and generates ideas from user input.

## Live Demo

- Frontend (Vercel): https://ai-text-assistant-sigma.vercel.app/
- Backend (Render): https://ai-text-assistant-x1ji.onrender.com/

## Features

- Actions: `summarize`, `rewrite`, `explain`, `ideas`
- Dark-green responsive UI
- Export result to Word (`.doc`) and PDF (`.pdf`)
- Copy result to clipboard
- Input validation and character limit
- Backend security basics: CORS allowlist, security headers, rate limiting
- Health endpoints: `/api/health` and `/health`

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- AI: OpenAI Responses API
- PDF Export: jsPDF

## Project Structure

```text
backend/
  server.js
  .env.example
frontend/
  src/
  .env.example
.github/workflows/ci.yml
```

## Local Development

1. Create env files:
   - `backend/.env` from `backend/.env.example`
   - `frontend/.env` from `frontend/.env.example`
2. Install dependencies:
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
3. Run apps:
   - Backend: `cd backend && npm run dev`
   - Frontend: `cd frontend && npm run dev`

## Environment Variables

Backend (`backend/.env`):

- `OPENAI_API_KEY`
- `OPENAI_MODEL` (default `gpt-5`)
- `PORT` (default `5000`)
- `ALLOWED_ORIGINS` (comma-separated)
- `NODE_ENV` (`development` or `production`)
- `TRUST_PROXY` (`true` on hosted platforms)
- `RATE_LIMIT_WINDOW_MS`
- `RATE_LIMIT_MAX_REQUESTS`

Frontend (`frontend/.env`):

- `VITE_API_URL` (backend base URL)

## API

- `POST /api/assist`  
  Body: `{ "text": "string", "action": "summarize|rewrite|explain|ideas" }`
- `GET /api/health`
- `GET /health`

## CI

GitHub Actions runs frontend lint/build and backend syntax checks on push/PR.

## License

MIT
