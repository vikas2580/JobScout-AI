
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.database.session import get_db
from app.models.job import Job
from app.models.user import User
from app.schemas.job import JobResponse, JobSyncResponse
from app.services.job_service import sync_greenhouse_jobs


router = APIRouter()


@router.post(
    "/sync",
    response_model=JobSyncResponse,
)
def sync_jobs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return sync_greenhouse_jobs(db)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc


@router.get("/", response_model=list[JobResponse])
def list_jobs(
    search: str | None = Query(default=None, max_length=100),
    location: str | None = Query(default=None, max_length=100),
    company: str | None = Query(default=None, max_length=100),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = select(Job).where(Job.is_active.is_(True))

    if search:
        query = query.where(
            Job.title.ilike(f"%{search}%")
            | Job.description.ilike(f"%{search}%")
        )

    if location:
        query = query.where(Job.location.ilike(f"%{location}%"))

    if company:
        query = query.where(Job.company.ilike(f"%{company}%"))

    query = (
        query
        .order_by(Job.posted_at.desc().nullslast(), Job.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return db.scalars(query).all()


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: UUID,
    db: Session = Depends(get_db),
):
    job = db.scalar(
        select(Job).where(
            Job.id == job_id,
            Job.is_active.is_(True),
        )
    )

    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found.",
        )

    return job
