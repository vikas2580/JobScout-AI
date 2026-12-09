from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.job import Job
from app.models.saved_job import SavedJob


def save_job(
    db: Session,
    user_id: UUID,
    job_id: UUID,
) -> SavedJob:

    job = db.scalar(
        select(Job).where(
            Job.id == job_id,
            Job.is_active.is_(True),
        )
    )

    if job is None:
        raise LookupError("Active job not found.")

    existing = db.scalar(
        select(SavedJob).where(
            SavedJob.user_id == user_id,
            SavedJob.job_id == job_id,
        )
    )

    if existing:
        return existing

    saved_job = SavedJob(
        user_id=user_id,
        job_id=job_id,
    )

    db.add(saved_job)
    db.commit()
    db.refresh(saved_job)

    return saved_job


def list_saved_jobs(
    db: Session,
    user_id: UUID,
    skip: int = 0,
    limit: int = 20,
):
    return db.scalars(
        select(SavedJob)
        .options(joinedload(SavedJob.job))
        .where(SavedJob.user_id == user_id)
        .order_by(SavedJob.created_at.desc())
        .offset(skip)
        .limit(limit)
    ).unique().all()


def remove_saved_job(
    db: Session,
    user_id: UUID,
    job_id: UUID,
) -> bool:

    saved_job = db.scalar(
        select(SavedJob).where(
            SavedJob.user_id == user_id,
            SavedJob.job_id == job_id,
        )
    )

    if saved_job is None:
        return False

    db.delete(saved_job)
    db.commit()

    return True