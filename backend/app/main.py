"""
FastAPI Application Entry Point
Configures CORS, database table initialization on startup, route registration,
and application lifecycle management.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import init_db
from .routes import router

# Configure logging format
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("resume_analyzer.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Lifespan context manager runs code before server startup and after shutdown.
    Automatically creates PostgreSQL tables on startup if available.
    """
    logger.info("Initializing AI Resume Analyzer Backend...")
    logger.info("Active AI Provider: %s", settings.AI_PROVIDER)
    if settings.AI_PROVIDER == "gemini":
        logger.info("Gemini Model: %s", settings.GEMINI_MODEL)
    
    # Initialize database tables
    db_ok = init_db()
    if db_ok:
        logger.info("PostgreSQL database is ready and tables are synchronized.")
    else:
        logger.warning(
            "Could not connect to PostgreSQL on startup. "
            "The app will still run, but database features require PostgreSQL 18 with database 'resume_db'."
        )

    yield

    logger.info("Shutting down AI Resume Analyzer Backend...")


# Create FastAPI application
app = FastAPI(
    title="AI Resume Analyzer API",
    description=(
        "Production-grade REST API for analyzing candidate resumes using AI recruiters. "
        "Built with FastAPI, PostgreSQL 18, and Google Gemini."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Configure Cross-Origin Resource Sharing (CORS)
# Allows the Vite React frontend (http://localhost:5173) to communicate seamlessly
origins = [
    settings.FRONTEND_ORIGIN.rstrip("/"),
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register route handlers
app.include_router(router)


@app.get("/", tags=["Root"])
def root():
    """Root landing endpoint with navigation links."""
    return {
        "message": "Welcome to AI Resume Analyzer API",
        "documentation": "/docs",
        "health": "/health",
        "active_provider": settings.AI_PROVIDER,
    }

