from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.resume import Resume
from app.models.job import Job
from app.models.user import User

from app.services.semantic_matching_service import (
    calculate_hybrid_score,
)


def get_semantic_recommendations(
    db: Session,
    user: User,
    resume_id: UUID,
    min_score: float = 0,
    limit: int = 20,
) -> list[dict]:

    resume = db.scalar(
        select(Resume).where(
            Resume.id == resume_id,
            Resume.user_id == user.id,
        )
    )

    if resume is None:
        raise LookupError("Resume not found.")

    jobs = db.scalars(
        select(Job).where(
            Job.is_active.is_(True)
        )
    ).all()

    results = []

    for job in jobs:
        breakdown = calculate_hybrid_score(
            resume,
            job,
        )

        score = breakdown["total_score"]

        if score < min_score:
            continue

        results.append({
            "job": job,
            "match_score": score,
            "score_breakdown": breakdown,
        })

    results.sort(
        key=lambda item: item["match_score"],
        reverse=True,
    )

    return results[:limit]