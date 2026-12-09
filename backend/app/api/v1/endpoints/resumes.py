
import os
import uuid
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.models.resume import Resume
from app.schemas.resume import ResumeResponse
from sqlalchemy import select
from app.services.resume_parser import (
    extract_resume_text,
    ResumeParsingError,
)

from app.services.resume_analyzer import analyze_resume


router = APIRouter()

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
CHUNK_SIZE = 1024 * 1024  # 1 MB

PROJECT_ROOT = Path(__file__).resolve().parents[4]
RESUME_STORAGE_DIR = PROJECT_ROOT / "storage" / "resumes"


def validate_file_signature(
    extension: str,
    file_header: bytes,
) -> bool:
    """Validate actual file signature."""

    if extension == ".pdf":
        return file_header.startswith(b"%PDF-")

    if extension == ".docx":
        return file_header.startswith(b"PK\x03\x04")

    return False


@router.post(
    "/upload",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    original_filename = Path((file.filename or "").replace("\\", "/")).name

    if not original_filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Filename is required.",
        )

    extension = Path(original_filename).suffix.lower()

    if extension not in {".pdf", ".docx"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF and DOCX files are supported.",
        )

    RESUME_STORAGE_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    unique_filename = f"{uuid.uuid4()}{extension}"

    temporary_path = (
        RESUME_STORAGE_DIR
        / f".{uuid.uuid4()}.upload{extension}"
    )

    final_path = RESUME_STORAGE_DIR / unique_filename

    total_size = 0
    first_chunk = b""
    upload_saved = False

    try:
        # Save uploaded file in chunks
        with temporary_path.open("wb") as destination:

            while True:
                chunk = await file.read(CHUNK_SIZE)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail="Resume file cannot exceed 5 MB.",
                    )

                if not first_chunk:
                    first_chunk = chunk[:8]

                destination.write(chunk)

        # Validate empty file
        if total_size == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty.",
            )

        # Validate actual file content
        if not validate_file_signature(
            extension,
            first_chunk,
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File content does not match its extension.",
            )

        # Extract text from PDF or DOCX
        extracted_text = extract_resume_text(temporary_path)

        # Analyze resume content
        analysis = analyze_resume(extracted_text)

        # Move file to permanent storage
        os.replace(temporary_path, final_path)

        # Create resume database record
        resume = Resume(
            user_id=current_user.id,
            file_name=original_filename,
            file_path=str(final_path),
            extracted_text=extracted_text,
            skills=analysis["skills"],
            experience_years=analysis["experience_years"],
            preferred_roles=analysis["preferred_roles"],
        )

        # Save to PostgreSQL
        db.add(resume)
        db.commit()
        upload_saved = True

        db.refresh(resume)

        return resume

    except ResumeParsingError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process resume.",
        ) from exc

    finally:
        await file.close()

        
        if temporary_path.exists():
            temporary_path.unlink()

        
        if final_path.exists() and not upload_saved:
            final_path.unlink()

        @router.get(
            "/",
            response_model=list[ResumeResponse],
        )
        def get_my_resumes(
            db: Session = Depends(get_db),
            current_user: User = Depends(get_current_user),
        ):
            resumes = db.scalars(
                select(Resume)
                .where(Resume.user_id == current_user.id)
                .order_by(Resume.created_at.desc())
            ).all()

            return resumes
        


    @router.get(
        "/{resume_id}",
        response_model=ResumeResponse,
    )
    def get_resume_by_id(
        resume_id: uuid.UUID,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
    ):
        resume = db.scalar(
            select(Resume).where(
                Resume.id == resume_id,
                Resume.user_id == current_user.id,
            )
        )

        if resume is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Resume not found.",
            )

        return resume
    @router.delete(
        "/{resume_id}",
        status_code=status.HTTP_204_NO_CONTENT,
    )
    def delete_resume(
        resume_id: uuid.UUID,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user),
    ):
        resume = db.scalar(
            select(Resume).where(
                Resume.id == resume_id,
                Resume.user_id == current_user.id,
            )
        )

        if resume is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Resume not found.",
            )

        file_path = Path(resume.file_path)

        db.delete(resume)
        db.commit()

        if file_path.is_file():
            file_path.unlink()

        return None