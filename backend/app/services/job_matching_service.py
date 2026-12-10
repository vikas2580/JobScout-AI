import re
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.job import Job
from app.models.job_match import JobMatch
from app.models.resume import Resume


def normalize_text(value: str) -> str:
    """Normalize text for case-insensitive comparison."""
    return re.sub(r"\s+", " ", value.lower()).strip()


def calculate_skill_score(
    resume_skills: list[str],
    job_text: str,
) -> float:
    """Calculate the percentage of resume skills found in a job."""
    if not resume_skills:
        return 0.0

    normalized_job_text = normalize_text(job_text)
    matched_skills = 0

    for skill in resume_skills:
        skill = normalize_text(skill)

        if not skill:
            continue

        pattern = r"(?<!\w)" + re.escape(skill) + r"(?!\w)"

        if re.search(pattern, normalized_job_text):
            matched_skills += 1

    return (matched_skills / len(resume_skills)) * 100


def extract_required_experience(job_text: str) -> float | None:
    """Extract minimum required years of experience from job text."""
    patterns = [
        r"(\d+(?:\.\d+)?)\s*\+\s*(?:years?|yrs?)",
        r"(\d+(?:\.\d+)?)\s*(?:-|to)\s*\d+(?:\.\d+)?\s*(?:years?|yrs?)",
        r"(?:at least|minimum of|min\.?)\s*(\d+(?:\.\d+)?)\s*(?:years?|yrs?)",
        r"(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\s+(?:of\s+)?experience",
    ]

    for pattern in patterns:
        match = re.search(pattern, job_text, re.IGNORECASE)

        if match:
            return float(match.group(1))

    return None


def calculate_experience_score(
    resume_experience: float,
    job_text: str,
) -> float:
    """Compare resume experience with the minimum job requirement."""
    required_experience = extract_required_experience(job_text)

    if required_experience is None:
        return 100.0

    if required_experience <= 0:
        return 100.0

    if resume_experience >= required_experience:
        return 100.0

    return min(
        (resume_experience / required_experience) * 100,
        100.0,
    )


def calculate_role_score(
    preferred_roles: list[str],
    job_title: str,
) -> float:
    """Compare preferred roles with the job title."""
    if not preferred_roles:
        return 0.0

    normalized_title = normalize_text(job_title)
    best_score = 0.0

    for role in preferred_roles:
        normalized_role = normalize_text(role)

        if not normalized_role:
            continue

        if normalized_role in normalized_title:
            return 100.0

        role_words = set(re.findall(r"\w+", normalized_role))
        title_words = set(re.findall(r"\w+", normalized_title))

        if role_words:
            score = (
                len(role_words.intersection(title_words))
                / len(role_words)
            ) * 100

            best_score = max(best_score, score)

    return best_score


def calculate_match_breakdown(
    resume: Resume,
    job: Job,
) -> dict:
    """Calculate individual and weighted matching scores."""

    job_text = " ".join(
        filter(None, [job.title, job.description])
    )

    skill_score = calculate_skill_score(
        resume.skills,
        job_text,
    )

    experience_score = calculate_experience_score(
        resume.experience_years,
        job_text,
    )

    role_score = calculate_role_score(
        resume.preferred_roles,
        job.title,
    )

    skill_contribution = round(skill_score * 0.60, 2)
    experience_contribution = round(experience_score * 0.20, 2)
    role_contribution = round(role_score * 0.20, 2)

    total_score = round(
        skill_contribution
        + experience_contribution
        + role_contribution,
        2,
    )

    return {
        "total_score": total_score,
        "skills": {
            "score": round(skill_score, 2),
            "weight": 60,
            "contribution": skill_contribution,
        },
        "experience": {
            "score": round(experience_score, 2),
            "weight": 20,
            "contribution": experience_contribution,
        },
        "preferred_role": {
            "score": round(role_score, 2),
            "weight": 20,
            "contribution": role_contribution,
        },
    }


def calculate_match_score(
    resume: Resume,
    job: Job,
) -> float:
    """Calculate overall resume-job matching score."""

    breakdown = calculate_match_breakdown(resume, job)

    return breakdown["total_score"]

def generate_job_matches(
    db: Session,
    user_id: UUID,
    resume_id: UUID,
) -> list[JobMatch]:
    """Generate or update matches for all active jobs."""
    resume = db.scalar(
        select(Resume).where(
            Resume.id == resume_id,
            Resume.user_id == user_id,
        )
    )

    if resume is None:
        raise LookupError("Resume not found.")

    jobs = db.scalars(
        select(Job).where(Job.is_active.is_(True))
    ).all()

    try:
        for job in jobs:
            score = calculate_match_score(resume, job)

            existing_match = db.scalar(
                select(JobMatch).where(
                    JobMatch.user_id == user_id,
                    JobMatch.resume_id == resume_id,
                    JobMatch.job_id == job.id,
                )
            )

            if existing_match:
                existing_match.match_score = score
            else:
                db.add(
                    JobMatch(
                        user_id=user_id,
                        resume_id=resume_id,
                        job_id=job.id,
                        match_score=score,
                    )
                )

        db.commit()

    except Exception:
        db.rollback()
        raise

    return db.scalars(
        select(JobMatch)
        .options(joinedload(JobMatch.job))
        .where(
            JobMatch.user_id == user_id,
            JobMatch.resume_id == resume_id,
        )
        .order_by(JobMatch.match_score.desc())
    ).unique().all()
