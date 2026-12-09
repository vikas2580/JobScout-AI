
from pathlib import Path

import pymupdf
from docx import Document


SUPPORTED_EXTENSIONS = {".pdf", ".docx"}


class ResumeParsingError(Exception):
    """Raised when a resume cannot be parsed."""


def extract_text_from_pdf(file_path: Path) -> str:
    """Extract selectable text from a PDF resume."""

    try:
        text_parts = []

        with pymupdf.open(str(file_path)) as pdf_document:
            if pdf_document.is_encrypted:
                raise ResumeParsingError(
                    "Password-protected PDFs are not supported."
                )

            for page in pdf_document:
                page_text = page.get_text("text")
                if page_text.strip():
                    text_parts.append(page_text.strip())

        extracted_text = "\n\n".join(text_parts).strip()

        if not extracted_text:
            raise ResumeParsingError(
                "No readable text found in PDF. "
                "The file may contain scanned images."
            )

        return extracted_text

    except ResumeParsingError:
        raise
    except Exception as exc:
        raise ResumeParsingError(
            "Unable to read the PDF resume."
        ) from exc


def extract_text_from_docx(file_path: Path) -> str:
    """Extract text from DOCX paragraphs and tables."""

    try:
        document = Document(str(file_path))
        text_parts = []

        # Extract paragraph text
        for paragraph in document.paragraphs:
            text = paragraph.text.strip()

            if text:
                text_parts.append(text)

        # Extract table text
        for table in document.tables:
            for row in table.rows:
                cells = [
                    cell.text.strip()
                    for cell in row.cells
                    if cell.text.strip()
                ]

                if cells:
                    text_parts.append(" | ".join(cells))

        extracted_text = "\n".join(text_parts).strip()

        if not extracted_text:
            raise ResumeParsingError(
                "No readable text found in DOCX file."
            )

        return extracted_text

    except ResumeParsingError:
        raise
    except Exception as exc:
        raise ResumeParsingError(
            "Unable to read the DOCX resume."
        ) from exc


def extract_resume_text(file_path: str | Path) -> str:
    """Detect file type and extract resume text."""

    path = Path(file_path)
    extension = path.suffix.lower()

    if extension not in SUPPORTED_EXTENSIONS:
        raise ResumeParsingError(
            "Unsupported file format. Upload PDF or DOCX."
        )

    if not path.is_file():
        raise ResumeParsingError(
            "Resume file does not exist."
        )

    if extension == ".pdf":
        return extract_text_from_pdf(path)

    if extension == ".docx":
        return extract_text_from_docx(path)

    raise ResumeParsingError("Unsupported resume format.")

