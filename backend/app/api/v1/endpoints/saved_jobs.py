from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.saved_job import SavedJobResponse

from app.services.saved_job_service import (
    save_job,
    list_saved_jobs,
    remove_saved_job,
)

router = APIRouter()


@router.post(
    "/{job_id}",
    response_model=SavedJobResponse,
    status_code=201,
)
def add_saved_job(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return save_job(db, current_user.id, job_id)

    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        ) from exc


@router.get(
    "/",
    response_model=list[SavedJobResponse],
)
def get_saved_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_saved_jobs(
        db,
        current_user.id,
        skip,
        limit,
    )


@router.delete(
    "/{job_id}",
    status_code=204,
)
def delete_saved_job(
    job_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = remove_saved_job(
        db,
        current_user.id,
        job_id,
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Saved job not found.",
        )

    return None