# AI Text Assistant

A full-stack AI text tool where users can paste text, choose an action, and get a generated result.  
Built to demonstrate practical product thinking, API integration, and clean UI delivery.

## Features

- Summarize, rewrite, explain, or generate ideas from input text
- Dark-green themed responsive UI
- Result export to Word (`.doc`) and PDF (`.pdf`)
- Copy-to-clipboard for generated output
- Input limit + validation (frontend and backend)
- CORS allowlist, security headers, and rate limiting
- Health endpoint for deployment checks (`GET /api/health`)

## Tech Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- AI: OpenAI Responses API
- Export: jsPDF

## Project Structure

```text
ai-text-assistant/
  backend/
    server.js
    .env.example
  frontend/
    src/
    .env.example
  .github/workflows/
  README.md
```

## Local Setup

1. Clone the repo.
2. Configure environment variables:
   - `backend/.env` from `backend/.env.example`
   - `frontend/.env` from `frontend/.env.example`
3. Install dependencies:
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
4. Run backend:
   - `cd backend && npm run dev`
5. Run frontend:
   - `cd frontend && npm run dev`

Frontend runs on `http://localhost:5173` and backend on `http://localhost:5000`.

## Environment Variables

Backend (`backend/.env`):

- `OPENAI_API_KEY`: Your OpenAI API key
- `OPENAI_MODEL`: Default `gpt-5`
- `PORT`: Default `5000`
- `ALLOWED_ORIGINS`: Comma-separated allowed frontend origins
- `NODE_ENV`: `development` or `production`
- `TRUST_PROXY`: `true` behind reverse proxies (Render/Railway/Fly)
- `RATE_LIMIT_WINDOW_MS`: Rate limit window in ms
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window per IP

Frontend (`frontend/.env`):

- `VITE_API_URL`: Backend base URL

## API

- `POST /api/assist`
  - Body: `{ "text": "string", "action": "summarize|rewrite|explain|ideas" }`
  - Returns: `{ "result": "string" }`
- `GET /api/health`
  - Returns service status and timestamp

## Deployment

### Frontend (Vercel)

1. Import the `frontend` directory as a Vercel project.
2. Set env var:
   - `VITE_API_URL=https://<your-backend-domain>`
3. Build command: `npm run build`
4. Output directory: `dist`

### Backend (Render/Railway/Fly)

1. Deploy the `backend` directory as a Node service.
2. Start command: `npm start`
3. Set production env vars (`OPENAI_API_KEY`, `ALLOWED_ORIGINS`, etc.).
4. Set `TRUST_PROXY=true` when your host uses a reverse proxy.

## Recruiter-Friendly Improvements Already Included

- Clear, focused use case and feature scope
- Production-safe defaults (validation, CORS, rate limiting)
- CI workflow for lint/build checks on push/PR
- Export functionality to demonstrate product completeness

## Recommended Next Additions

- Add screenshot(s) + short demo GIF in this README
- Add basic tests (frontend interaction + backend route tests)
- Add custom domain and link project on LinkedIn/CV

## Live Links

- Frontend: `TODO`
- Backend: `TODO`

## License

MIT
