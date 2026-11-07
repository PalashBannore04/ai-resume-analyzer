"""
Database Configuration & Session Management
Uses SQLAlchemy 2.x ORM to manage PostgreSQL connections and table lifecycles.
"""

import logging
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker, Session
from .config import settings

logger = logging.getLogger("resume_analyzer.database")

# Create SQLAlchemy 2.x engine
# pool_pre_ping checks if connection is alive before issuing queries
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
)

# Session factory for individual requests
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""
    pass


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that provides a database session per request
    and guarantees it is closed when the request finishes.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> bool:
    """
    Initializes database tables defined in models.py on application startup.
    Returns True if successful, False if database is unavailable.
    """
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables verified / created successfully.")
        return True
    except Exception as exc:
        logger.error(
            "Database initialization failed. Please ensure PostgreSQL 18 is running, "
            "database 'resume_db' exists, and DATABASE_URL in backend/.env is correct. "
            "Underlying error: %s",
            exc,
        )
        return False

