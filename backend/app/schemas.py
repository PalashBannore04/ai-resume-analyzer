"""
Pydantic Schemas for Data Validation & API Serialization
Enforces strict schema validation for AI analysis outputs and API requests/responses.
"""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict


class SuggestionItem(BaseModel):
    """Specific section improvement recommendation."""
    section: str = Field(
        ...,
        description="Name of the resume section (e.g., Projects, Work Experience, Skills, Education, Summary)",
        examples=["Projects"],
    )
    advice: str = Field(
        ...,
        description="Clear, actionable recommendation to improve this section",
        examples=["Add quantifiable impact metrics such as % latency reduction or throughput increase."],
    )


class ResumeAnalysisResult(BaseModel):
    """
    Standard schema for the AI evaluation output.
    Must be returned cleanly by all providers (Gemini, Ollama, Claude, Mock).
    """
    score: int = Field(
        ...,
        ge=0,
        le=100,
        description="Overall resume score between 0 and 100",
        examples=[85],
    )
    summary: str = Field(
        ...,
        min_length=10,
        description="2 to 3 concise sentences summarizing the candidate's profile, qualifications, and readiness",
        examples=[
            "Strong Data Science profile with solid experience in predictive modeling and PyTorch. "
            "Good demonstration of end-to-end projects with clear technical foundations. "
            "Could be enhanced with more cloud deployment details."
        ],
    )
    strengths: List[str] = Field(
        default_factory=list,
        description="List of specific strengths identified in the resume",
        examples=[
            "Hands-on machine learning experience using PyTorch and Scikit-learn",
            "Included quantifiable project achievements",
            "Clear technical skill taxonomy"
        ],
    )
    skill_gaps: List[str] = Field(
        default_factory=list,
        description="List of missing skills or tools relative to the target role or modern industry standards",
        examples=[
            "Cloud deployment experience (e.g., AWS SageMaker, GCP Vertex AI, or Docker)",
            "Automated CI/CD testing pipelines for machine learning code"
        ],
    )
    suggestions: List[SuggestionItem] = Field(
        default_factory=list,
        description="Actionable section-by-section advice for boosting resume appeal",
    )


class AnalysisSummaryResponse(BaseModel):
    """Lightweight representation of an analysis for listing in the history page."""
    id: int
    filename: str
    score: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AnalysisDetailResponse(BaseModel):
    """Full analysis representation including structured results."""
    id: int
    filename: str
    job_description: Optional[str] = None
    score: int
    result_json: ResumeAnalysisResult
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class HealthResponse(BaseModel):
    """System health check payload."""
    status: str
    provider: str
    model: Optional[str] = None
    database: str
    version: str = "1.0.0"


class MessageResponse(BaseModel):
    """Generic message response."""
    message: str
    id: Optional[int] = None


class ChatMessage(BaseModel):
    """Individual message in career coach chat history."""
    role: str = Field(..., description="'user' or 'assistant'")
    content: str = Field(..., description="Message text")


class ChatRequest(BaseModel):
    """Request payload sent to the Career & Skill Gap Coach chatbot."""
    analysis_id: Optional[int] = Field(
        None,
        description="Optional ID of the resume analysis to ground the chatbot in candidate context"
    )
    message: str = Field(..., min_length=1, description="Candidate prompt or question")
    history: List[ChatMessage] = Field(
        default_factory=list,
        description="Prior conversation history for multi-turn context"
    )


class ChatResponse(BaseModel):
    """Response returned by the Career & Skill Gap Coach."""
    response: str
    suggested_followups: List[str] = Field(
        default_factory=list,
        description="Quick follow-up questions candidate can ask next"
    )


