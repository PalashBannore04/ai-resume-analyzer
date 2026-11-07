"""
Application Configuration Module
Reads configuration settings from the environment or a .env file using pydantic-settings.
"""

from typing import Optional
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

# Locate backend root directory where .env usually lives
BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """
    Central application settings.
    Default values are provided for safe local development;
    real secrets and custom values are loaded from backend/.env.
    """

    # AI Provider configuration: "gemini" | "ollama" | "claude" | "mock"
    AI_PROVIDER: str = "gemini"

    # Google Gemini Configuration
    GEMINI_API_KEY: Optional[str] = ""
    GEMINI_MODEL: Optional[str] = "gemini-2.5-flash"

    # Anthropic Claude Configuration (optional)
    ANTHROPIC_API_KEY: Optional[str] = ""
    CLAUDE_MODEL: Optional[str] = "claude-3-5-sonnet-20241022"

    # Ollama Local Configuration (optional)
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3"

    # Database Configuration (PostgreSQL 18 default)
    DATABASE_URL: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/resume_db"

    # Frontend CORS origin
    FRONTEND_ORIGIN: str = "http://localhost:5173"

    # Upload restrictions
    MAX_UPLOAD_MB: int = 5

    # Max characters to send to AI models to avoid token limits / costs (~2500 words)
    MAX_AI_TEXT_CHARS: int = 12000

    model_config = SettingsConfigDict(
        env_file=(str(BACKEND_DIR / ".env"), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


# Singleton settings instance
settings = Settings()

