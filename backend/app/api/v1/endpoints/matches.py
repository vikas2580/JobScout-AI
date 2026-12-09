from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.dependencies import get_current_user
from app.database.session import get_db
from app.models.job_match import JobMatch
from app.models.resume import Resume
from app.models.user import User
from app.schemas.match import (
    JobMatchResponse,
    MatchGenerateRequest,
)
from app.services.job_matching_service import (
    calculate_match_breakdown,
    generate_job_matches,
)


router = APIRouter()


def serialize_matches(
    db: Session,
    matches: list[JobMatch],
) -> list[dict]:
    """Build API responses with dynamically calculated score breakdowns."""

    if not matches:
        return []

    resume_ids = {match.resume_id for match in matches}

    resumes = db.scalars(
        select(Resume).where(Resume.id.in_(resume_ids))
    ).all()

    resume_map = {
        resume.id: resume
        for resume in resumes
    }

    results = []

    for match in matches:
        resume = resume_map.get(match.resume_id)

        if resume is None:
            continue

        results.append({
            "id": match.id,
            "resume_id": match.resume_id,
            "job": match.job,
            "match_score": match.match_score,
            "score_breakdown": calculate_match_breakdown(
                resume,
                match.job,
            ),
            "created_at": match.created_at,
        })

    return results


@router.post(
    "/generate",
    response_model=list[JobMatchResponse],
)
def generate_matches(
    payload: MatchGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        matches = generate_job_matches(
            db=db,
            user_id=current_user.id,
            resume_id=payload.resume_id,
        )

        return serialize_matches(db, matches)

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.get(
    "/",
    response_model=list[JobMatchResponse],
)
def list_matches(
    resume_id: UUID | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        select(JobMatch)
        .options(joinedload(JobMatch.job))
        .where(JobMatch.user_id == current_user.id)
    )

    if resume_id:
        query = query.where(
            JobMatch.resume_id == resume_id
        )

    query = (
        query
        .order_by(JobMatch.match_score.desc())
        .offset(skip)
        .limit(limit)
    )

    matches = db.scalars(query).unique().all()

    return serialize_matches(db, matches)