# Meeting Summarizer

## What It Does

A small web application that takes a meeting transcript and produces a concise, structured summary (overview, key decisions, action items, discussion highlights) using a local LLM. The summary streams back to the browser token-by-token as it is generated, with a live status indicator showing whether the backend and the Ollama model are reachable.

## Tech Stack

- Frontend: Next.js 16 + TypeScript
- Backend: Python 3.11 + FastAPI
- AI: Ollama + qwen2.5:1.5b (1.5B parameter model)
- Infrastructure: Docker + Docker Compose

## Prerequisites

- Docker Desktop installed and running
- Minimum 4 GB RAM available for Docker
- Internet connection (for first-time model download)

## Setup Instructions

**Step 1.** Clone the repository

```bash
git clone <repo-url>
cd <project-folder>
```

**Step 2.** Start all services

```bash
docker compose up --build
```

**Step 3.** Pull the AI model (run this in a new terminal while containers are running)

```bash
docker exec -it ollama ollama pull qwen2.5:1.5b
```

This downloads ~900 MB and takes 2–3 minutes. The model is persisted in a named Docker volume, so you only need to do this once.

**Step 4.** Open the app

[http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `OLLAMA_HOST` | `http://ollama:11434` | Ollama service URL |
| `OLLAMA_MODEL` | `qwen2.5:1.5b` | Model to use |
| `OLLAMA_TEMPERATURE` | `0.2` | Generation temperature |
| `OLLAMA_NUM_PREDICT` | `900` | Max tokens to generate |
| `OLLAMA_NUM_CTX` | `8192` | Context window size |

See [`.env.example`](.env.example) for a copy you can rename to `.env`.

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check for backend and Ollama |
| POST | `/api/summarize` | Summarize a meeting transcript (streaming) |
| GET | `/api/` | Service info |

`POST /api/summarize` request body:

```json
{
  "notes": "your transcript here"
}
```

The response is a `text/plain` stream of summary tokens.

## Running Without Docker (Development)

**Terminal 1** — start Ollama:

```bash
ollama serve
```

**Terminal 2** — pull the model:

```bash
ollama pull qwen2.5:1.5b
```

**Terminal 3** — start the backend:

```bash
cd backend
pip install -r requirements.txt
export OLLAMA_HOST=http://localhost:11434
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 4** — start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Troubleshooting

**Problem:** Summary shows `[ollama error: model not found]`
**Fix:** Run the `ollama pull` command in Step 3 above.

**Problem:** Status pill shows "Ollama down"
**Fix:** Wait 10 seconds after `docker compose up` — Ollama needs time to initialize. If it persists, check `docker logs ollama`.

**Problem:** `docker compose up` fails with port already in use
**Fix:** Something is already using port 3000, 8000, or 11434. Stop that process first (`lsof -i :3000`, etc.).

**Problem:** Very slow summarization
**Fix:** Increase Docker Desktop memory limit to at least 4 GB in Docker Desktop settings (Settings → Resources → Memory).

## Architecture

```
[browser :3000] → [Next.js Route Handlers /api/*] → [FastAPI backend :8000] → [Ollama :11434]
```

The Next.js Route Handlers (`app/api/summarize/route.ts`, `app/api/health/route.ts`) proxy requests from the browser to the FastAPI backend, passing the streaming response body through unbuffered so tokens reach the browser as Ollama produces them.
