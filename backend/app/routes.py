"""
API Route Handlers
Defines all endpoints for health checks, resume uploads, AI evaluation, and analysis history.
"""

import os
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import select, desc, text

from .config import settings
from .database import get_db, engine
from .models import Analysis
from .schemas import (
    HealthResponse,
    AnalysisSummaryResponse,
    AnalysisDetailResponse,
    MessageResponse,
    ChatRequest,
    ChatResponse,
)
from .parser import parse_resume_file, truncate_for_ai, EmptyTextError, UnsupportedFileTypeError
from .analyzer import analyze_resume, chat_with_coach

logger = logging.getLogger("resume_analyzer.routes")

router = APIRouter()


# ---------------------------------------------------------------------------
# Health Check Endpoint
# ---------------------------------------------------------------------------

@router.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check(db: Session = Depends(get_db)):
    """
    Returns application health status, active AI provider, model ID,
    and PostgreSQL connection status.
    """
    db_status = "connected"
    try:
        # Quick liveness ping to database
        db.execute(text("SELECT 1"))
    except Exception as exc:
        logger.warning("Database health check ping failed: %s", exc)
        db_status = "disconnected"

    model_display = None
    if settings.AI_PROVIDER == "gemini":
        model_display = settings.GEMINI_MODEL
    elif settings.AI_PROVIDER == "claude":
        model_display = settings.CLAUDE_MODEL
    elif settings.AI_PROVIDER == "ollama":
        model_display = settings.OLLAMA_MODEL
    elif settings.AI_PROVIDER == "mock":
        model_display = "builtin-mock"

    return HealthResponse(
        status="ok",
        provider=settings.AI_PROVIDER,
        model=model_display,
        database=db_status,
        version="1.0.0",
    )


# ---------------------------------------------------------------------------
# Resume Analysis Endpoint
# ---------------------------------------------------------------------------

@router.post(
    "/api/analyze",
    response_model=AnalysisDetailResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Resume Analysis"],
)
async def upload_and_analyze_resume(
    file: UploadFile = File(
        ...,
        description="The candidate's resume document (.pdf or .docx format, max size specified by MAX_UPLOAD_MB)"
    ),
    job_description: Optional[str] = Form(
        None,
        description="Optional job description to benchmark the candidate against"
    ),
    db: Session = Depends(get_db),
):
    """
    Accepts a resume upload, extracts text, runs the AI evaluation,
    stores results in the PostgreSQL database, and returns the full analysis.
    """
    filename = file.filename or "unknown_resume"
    _, ext = os.path.splitext(filename.lower())

    # 1. Validate file extension
    if ext not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Please upload a .pdf or .docx document.",
        )

    # 2. Read bytes and check size limit
    try:
        content_bytes = await file.read()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file: {str(exc)}",
        ) from exc

    file_size_mb = len(content_bytes) / (1024 * 1024)
    if file_size_mb > settings.MAX_UPLOAD_MB:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=(
                f"File size ({file_size_mb:.2f} MB) exceeds maximum allowed limit "
                f"of {settings.MAX_UPLOAD_MB} MB."
            ),
        )

    # 3. Extract digital text from document
    try:
        extracted_text = parse_resume_file(content_bytes, filename)
    except EmptyTextError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc
    except UnsupportedFileTypeError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Could not extract text from document: {str(exc)}",
        ) from exc

    # 4. Limit text length sent to the AI model
    ai_text, was_truncated = truncate_for_ai(extracted_text, max_chars=settings.MAX_AI_TEXT_CHARS)

    # Privacy conscious logging: never print full resume text to terminal/logs!
    logger.info(
        "Processing resume: filename='%s', size=%.2f MB, extracted_chars=%d, truncated=%s",
        filename,
        file_size_mb,
        len(extracted_text),
        was_truncated,
    )

    # 5. Execute AI analysis
    analysis_result = analyze_resume(ai_text, job_description)

    # 6. Save to PostgreSQL database
    try:
        db_record = Analysis(
            filename=filename,
            resume_text=extracted_text,
            job_description=job_description.strip() if job_description else None,
            score=analysis_result["score"],
            result_json=analysis_result,
        )
        db.add(db_record)
        db.commit()
        db.refresh(db_record)
    except Exception as db_exc:
        db.rollback()
        logger.error("Failed to save analysis to database: %s", db_exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Analysis succeeded but failed to save to database. "
                "Please verify PostgreSQL connection settings."
            ),
        ) from db_exc

    logger.info(
        "Analysis complete for ID=%d ('%s') with score=%d",
        db_record.id,
        filename,
        db_record.score,
    )

    return db_record


# ---------------------------------------------------------------------------
# History Listing Endpoint
# ---------------------------------------------------------------------------

@router.get(
    "/api/analyses",
    response_model=List[AnalysisSummaryResponse],
    tags=["History"],
)
def list_analyses(db: Session = Depends(get_db)):
    """
    Returns a list of all historical analyses (id, filename, score, created_at)
    ordered with the newest records first.
    """
    stmt = select(Analysis).order_by(desc(Analysis.created_at))
    results = db.scalars(stmt).all()
    return results


# ---------------------------------------------------------------------------
# Analysis Detail Endpoint
# ---------------------------------------------------------------------------

@router.get(
    "/api/analyses/{analysis_id}",
    response_model=AnalysisDetailResponse,
    tags=["History"],
)
def get_analysis_detail(analysis_id: int, db: Session = Depends(get_db)):
    """
    Retrieves full details and structured AI findings for a specific analysis by ID.
    """
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Analysis record with ID {analysis_id} not found.",
        )
    return analysis


# ---------------------------------------------------------------------------
# Delete Analysis Endpoint
# ---------------------------------------------------------------------------

@router.delete(
    "/api/analyses/{analysis_id}",
    response_model=MessageResponse,
    tags=["History"],
)
def delete_analysis(analysis_id: int, db: Session = Depends(get_db)):
    """
    Deletes an analysis record from the database.
    """
    analysis = db.get(Analysis, analysis_id)
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Analysis record with ID {analysis_id} not found.",
        )

    db.delete(analysis)
    db.commit()
    logger.info("Deleted analysis ID=%d ('%s')", analysis_id, analysis.filename)

    return MessageResponse(
        message=f"Analysis '{analysis.filename}' (ID {analysis_id}) deleted successfully.",
        id=analysis_id,
    )


# ---------------------------------------------------------------------------
# Career Coach & Skill Gap Chatbot Endpoint
# ---------------------------------------------------------------------------

@router.post(
    "/api/chat",
    response_model=ChatResponse,
    tags=["Career Coach"],
)
def chat_career_coach(payload: ChatRequest, db: Session = Depends(get_db)):
    """
    Career & Skill Gap Remediation Coach.
    Answers candidate questions, suggests portfolio projects to cure critical skill gaps,
    and provides resume improvement advice grounded in the candidate's analysis.
    """
    context = None
    if payload.analysis_id:
        analysis = db.get(Analysis, payload.analysis_id)
        if analysis:
            res_json = analysis.result_json or {}
            context = {
                "score": analysis.score,
                "summary": res_json.get("summary", ""),
                "strengths": res_json.get("strengths", []),
                "skill_gaps": res_json.get("skill_gaps", []),
                "job_description": analysis.job_description,
            }

    history_dicts = [{"role": m.role, "content": m.content} for m in payload.history]
    result = chat_with_coach(
        message=payload.message,
        history=history_dicts,
        context=context,
    )
    return ChatResponse(
        response=result.get("response", ""),
        suggested_followups=result.get("suggested_followups", []),
    )


