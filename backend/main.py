# Built-in Python modules
import json
import logging
import os

# Third-party libraries
import httpx

# FastAPI framework imports
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

# Pydantic for request validation
from pydantic import BaseModel, Field

# Configure logging level
logging.basicConfig(level=logging.INFO)

# Ollama server URL
# Default: http://localhost:11434
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://localhost:11434")


# Model name to use in Ollama
# Default model: qwen2.5:1.5b
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:1.5b")
# Controls randomness of AI output
# Lower value = more deterministic output
OLLAMA_TEMPERATURE = float(os.getenv("OLLAMA_TEMPERATURE", "0.2"))
# Maximum number of tokens to generate
OLLAMA_NUM_PREDICT = int(os.getenv("OLLAMA_NUM_PREDICT", "900"))
# Maximum context size
# Defines how much text model can remember
OLLAMA_NUM_CTX = int(os.getenv("OLLAMA_NUM_CTX", "8192"))

# Create FastAPI application instance

app = FastAPI()

# ==============================
# CORS Configuration
# ==============================

# Allows frontend applications
# from different origins to access backend APIs
app.add_middleware(
    CORSMiddleware,
     # Allow all origins
    allow_origins=["*"],
     # Credentials disabled

    allow_credentials=False,
     # Allow all HTTP methods
    allow_methods=["*"],
    # Allow all headers
    allow_headers=["*"],
)

# Pydantic model for request validation
class MeetingRequest(BaseModel):
    notes: str = Field(min_length=1, max_length=100000)

# Simple test endpoint
@app.get("/api/")
def home():
    return {
        "message": "Backend Running"
    }

# ==============================
# Health Check Endpoint
# ==============================

# Checks whether:
# 1. Backend is running
# 2. Ollama server is reachable

@app.get("/api/health")
async def health():
    ollama_up = False
    try:

        # Create async HTTP client
        async with httpx.AsyncClient(timeout=2) as client:
            # Call Ollama API
            r = await client.get(f"{OLLAMA_HOST}/api/tags")
             # If status code = 200
        # Ollama is considered UP
        ollama_up = r.status_code == 200
    except Exception:
        ollama_up = False
    # Return backend + Ollama status
    return {
        "backend": "up",
        "ollama": "up" if ollama_up else "down",
    }
# ==============================
# System Prompt
# ==============================

# Prompt instructions sent to LLM
# Defines summarization format/rules

SYSTEM_PROMPT = """You are an expert meeting summarizer.

Read the transcript and produce a concise, well-structured summary. Never repeat the transcript verbatim. Never list every attendee unless directly relevant. Skip roll calls, greetings, gavel strikes, procedural motions to approve agendas/minutes, and small talk.

You MUST output ALL FOUR sections below, in this exact order, every time, even if a section is empty. No preamble. No closing remarks. No text outside these sections.

## Overview
One or two sentences describing what the meeting was about and its overall outcome.

## Key Decisions
- One bullet per concrete decision (approvals, resolutions, votes that passed, policy changes, dollar amounts).
- If there were none, write a single bullet: None.

## Action Items
- Format each bullet as: **Owner** — task [by date if stated].
- If there were none, write a single bullet: None.

## Discussion Highlights
- 3 to 6 bullets capturing the substantive topics discussed, including concerns raised and the reasoning behind decisions.
- Each bullet must be a complete sentence, no longer than 25 words.
- This section is REQUIRED; you must always produce at least 3 bullets unless the transcript is extremely short.

Rules:
- Total length must stay under 300 words.
- Use plain factual language. Do not editorialize.
- Do not invent facts that are not in the transcript.
- Use `## ` (two hashes + space) for each section heading exactly as shown."""


# POST API endpoint for summarizing meeting transcripts
@app.post("/api/summarize")
async def summarize_meeting(request: MeetingRequest):

    logging.info(f"Summarize request received, model={OLLAMA_MODEL}")
    # ==============================
    # Request Payload for Ollama
    # ==============================
    payload = {
        "model": OLLAMA_MODEL,
        "messages": [

            # System prompt
            {"role": "system", "content": SYSTEM_PROMPT},
            # User message
            {
                "role": "user",
                "content": (
                    "Summarize the following meeting transcript "
                    "using the required format.\n\n"
                    "TRANSCRIPT:\n"
                    f"{request.notes}"
                ),
            },
        ],
         # Enable streaming response
        "stream": True,
        # Model configuration
        "options": {
            "temperature": OLLAMA_TEMPERATURE,
            "top_p": 0.9,
            "num_predict": OLLAMA_NUM_PREDICT,
            "num_ctx": OLLAMA_NUM_CTX,
        },
    }

    # ==============================
    # Token Streaming Function
    # ==============================

    async def token_stream():
        try:
              # Create async HTTP client
            async with httpx.AsyncClient(timeout=300) as client:
                 # Send POST request to Ollama
                async with client.stream(
                    "POST",
                    f"{OLLAMA_HOST}/api/chat",
                    json=payload,
                ) as r:
                   # Read streamed response line-by-line
                    async for line in r.aiter_lines():
                        if not line:
                            continue
                        try:
                            data = json.loads(line)
                        except json.JSONDecodeError:
                            continue
                        if "error" in data:
                            yield f"\n[ollama error: {data['error']}]"
                            return
                        chunk = data.get("message", {}).get("content", "")
                        if chunk:
                            yield chunk
                        if data.get("done"):
                            return
        except Exception as e:
            yield f"\n[error: {e}]"
    # ==============================
    # Return Streaming Response
    # ==============================
    return StreamingResponse(
        token_stream(),
         # Plain text response
        media_type="text/plain; charset=utf-8",
         # Disable buffering for real-time streaming
        headers={"X-Accel-Buffering": "no", "Cache-Control": "no-cache"},
    )
