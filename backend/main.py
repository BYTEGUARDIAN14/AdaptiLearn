"""AdaptiLearn API — FastAPI application entry point."""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from routers import courses, chapters, content, quiz, progress, ai_coach
import traceback
import logging

app = FastAPI(
    title="AdaptiLearn API",
    description="AI-native adaptive learning platform API",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all routers with /api/v1 prefix
app.include_router(courses.router, prefix="/api/v1")
app.include_router(chapters.router, prefix="/api/v1")
app.include_router(content.router, prefix="/api/v1")
app.include_router(quiz.router, prefix="/api/v1")
app.include_router(progress.router, prefix="/api/v1")
app.include_router(ai_coach.router, prefix="/api/v1")

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logging.error(f"Unhandled exception: {exc}")
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error. Please check backend logs. Make sure database credentials in .env are correct."},
        headers={"Access-Control-Allow-Origin": "http://localhost:3000", "Access-Control-Allow-Credentials": "true"}
    )


@app.get("/")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


@app.get("/api/v1/health")
async def api_health():
    """API health check endpoint."""
    return {"status": "ok", "service": "AdaptiLearn API"}
