import os
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from brewbuddy import answer

load_dotenv()

MAX_MESSAGE_LENGTH = 1000

raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app = FastAPI(title="Brew Buddy API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "brew-buddy"}


@app.post("/chat")
async def chat(request: Request) -> dict:
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON request body.")

    if not isinstance(body, dict) or "message" not in body:
        raise HTTPException(status_code=400, detail="Field 'message' is required.")

    message = body.get("message")
    if not isinstance(message, str) or not message.strip():
        raise HTTPException(
            status_code=400, detail="Field 'message' must be a non-empty string."
        )

    trimmed = message.strip()
    if len(trimmed) > MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Message must be {MAX_MESSAGE_LENGTH} characters or fewer.",
        )

    try:
        return answer(trimmed)
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Brew Buddy is temporarily unavailable. Please try again.",
        )
