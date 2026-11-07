"""
Resume File Parser Module
Extracts readable digital text from PDF and DOCX files using pypdf and python-docx.
Includes validation for empty or scanned image documents.
"""

import io
import os
import logging
from typing import Tuple
import pypdf
import docx

logger = logging.getLogger("resume_analyzer.parser")


class ResumeParsingError(Exception):
    """Base exception for parsing failures."""
    pass


class EmptyTextError(ResumeParsingError):
    """Raised when the document contains no selectable digital text (e.g. scanned image)."""
    pass


class UnsupportedFileTypeError(ResumeParsingError):
    """Raised when an uploaded file is neither PDF nor DOCX."""
    pass


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extracts selectable text from a PDF file using pypdf.
    """
    try:
        reader = pypdf.PdfReader(io.BytesIO(file_bytes))
        pages_text = []
        for index, page in enumerate(reader.pages):
            text = page.extract_text()
            if text:
                pages_text.append(text.strip())
        return "\n\n".join(pages_text).strip()
    except Exception as exc:
        logger.error("Failed to parse PDF document: %s", exc)
        raise ResumeParsingError(f"Could not read PDF document: {str(exc)}") from exc


def extract_text_from_docx(file_bytes: bytes) -> str:
    """
    Extracts text from paragraphs and tables in a DOCX file using python-docx.
    Many modern resumes use tables for layouts, so table cells are included.
    """
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        paragraphs_text = [p.text.strip() for p in doc.paragraphs if p.text.strip()]

        # Extract text from tables if any
        table_text = []
        for table in doc.tables:
            for row in table.rows:
                row_cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_cells:
                    table_text.append(" | ".join(row_cells))

        combined = paragraphs_text + table_text
        return "\n".join(combined).strip()
    except Exception as exc:
        logger.error("Failed to parse DOCX document: %s", exc)
        raise ResumeParsingError(f"Could not read DOCX document: {str(exc)}") from exc


def parse_resume_file(file_bytes: bytes, filename: str) -> str:
    """
    Validates file extension, extracts digital text, and checks that
    the extracted text is non-empty.

    Args:
        file_bytes: Raw bytes of the uploaded file.
        filename: Name of the uploaded file (used for extension detection).

    Returns:
        Extracted text as a string.

    Raises:
        UnsupportedFileTypeError: If file is not .pdf or .docx.
        EmptyTextError: If extracted text is empty or under 20 characters.
        ResumeParsingError: If file cannot be processed.
    """
    _, ext = os.path.splitext(filename.lower())

    if ext == ".pdf":
        text = extract_text_from_pdf(file_bytes)
    elif ext == ".docx":
        text = extract_text_from_docx(file_bytes)
    else:
        raise UnsupportedFileTypeError(
            f"Unsupported file format '{ext}'. Only .pdf and .docx files are accepted."
        )

    # Scanned documents, image-only PDFs, or blank files will yield little or no text
    cleaned_text = text.strip()
    if not cleaned_text or len(cleaned_text) < 20:
        raise EmptyTextError(
            "The uploaded resume appears to be empty or a scanned image with no selectable text. "
            "Please upload a PDF or DOCX containing digital text."
        )

    # Privacy conscious logging: never log the full resume text!
    logger.info("Successfully extracted %d characters from '%s'", len(cleaned_text), filename)
    return cleaned_text


def truncate_for_ai(text: str, max_chars: int = 12000) -> Tuple[str, bool]:
    """
    Safely limits the resume text length before sending to an LLM,
    preventing prompt overflow and token waste.
    """
    if len(text) <= max_chars:
        return text, False
    truncated = text[:max_chars]
    footer = f"\n\n[Note: Resume text truncated to {max_chars} characters for analysis]"
    return truncated + footer, True

