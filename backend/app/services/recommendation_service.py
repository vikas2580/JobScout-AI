from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.job_match import JobMatch
from app.models.resume import Resume
from app.models.user import User

from app.services.job_matching_service import (
    calculate_match_breakdown,
)


def recommendation_label(score: float) -> str:
    if score >= 80:
        return "Excellent Match"

    if score >= 60:
        return "Good Match"

    if score >= 40:
        return "Potential Match"

    return "Low Match"


def recommendation_reasons(breakdown: dict) -> list[str]:
    reasons = []

    skills = breakdown["skills"]["score"]
    experience = breakdown["experience"]["score"]
    role = breakdown["preferred_role"]["score"]

    if skills >= 80:
        reasons.append(
            "Your resume skills strongly match this job."
        )
    elif skills >= 40:
        reasons.append(
            "Some of your resume skills match this job."
        )

    if experience >= 100:
        reasons.append(
            "Your experience meets the detected requirement."
        )
    elif experience > 0:
        reasons.append(
            "Your experience partially matches the detected requirement."
        )

    if role >= 80:
        reasons.append(
            "The job title closely matches your preferred role."
        )
    elif role >= 40:
        reasons.append(
            "The job title is related to your preferred role."
        )

    return reasons or [
        "This job is included based on your overall matching score."
    ]


def get_recommendations(
    db: Session,
    user: User,
    resume_id: UUID,
    min_score: float = 0,
    skip: int = 0,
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

    matches = db.scalars(
        select(JobMatch)
        .options(joinedload(JobMatch.job))
        .where(
            JobMatch.user_id == user.id,
            JobMatch.resume_id == resume_id,
            JobMatch.match_score >= min_score,
            JobMatch.job.has(is_active=True),
        )
        .order_by(
            JobMatch.match_score.desc(),
            JobMatch.created_at.desc(),
        )
        .offset(skip)
        .limit(limit)
    ).unique().all()

    recommendations = []

    for match in matches:
        breakdown = calculate_match_breakdown(
            resume,
            match.job,
        )

        score = breakdown["total_score"]

        if score < min_score:
            continue

        recommendations.append({
            "id": match.id,
            "resume_id": match.resume_id,
            "job": match.job,
            "match_score": score,
            "score_breakdown": breakdown,
            "recommendation_label": recommendation_label(score),
            "reasons": recommendation_reasons(breakdown),
            "created_at": match.created_at,
        })

    return sorted(
        recommendations,
        key=lambda item: item["match_score"],
        reverse=True,
    )