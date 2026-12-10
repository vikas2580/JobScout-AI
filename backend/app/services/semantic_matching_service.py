from functools import lru_cache

import numpy as np
from sentence_transformers import SentenceTransformer

from app.config import settings
from app.models.resume import Resume
from app.models.job import Job

from app.services.job_matching_service import (
    calculate_match_breakdown,
)


@lru_cache(maxsize=1)
def get_embedding_model():
    return SentenceTransformer(
        settings.SEMANTIC_MODEL_NAME
    )


def build_resume_text(resume: Resume) -> str:
    parts = [
        resume.extracted_text or "",
        " ".join(resume.skills or []),
        " ".join(resume.preferred_roles or []),
    ]

    return " ".join(part for part in parts if part).strip()


def build_job_text(job: Job) -> str:
    return " ".join(
        part for part in [
            job.title or "",
            job.company or "",
            job.location or "",
            job.description or "",
        ]
        if part
    ).strip()


def calculate_semantic_score(
    resume_text: str,
    job_text: str,
) -> float:

    if not resume_text or not job_text:
        return 0.0

    model = get_embedding_model()

    embeddings = model.encode(
        [resume_text, job_text],
        normalize_embeddings=True,
        convert_to_numpy=True,
    )

    similarity = float(
        np.dot(embeddings[0], embeddings[1])
    )

    # Convert cosine similarity from [-1, 1] to [0, 100].
    return round(
        max(0.0, min(100.0, (similarity + 1) * 50)),
        2,
    )


def calculate_hybrid_score(
    resume: Resume,
    job: Job,
) -> dict:

    semantic_score = calculate_semantic_score(
        build_resume_text(resume),
        build_job_text(job),
    )

    rule_based = calculate_match_breakdown(
        resume,
        job,
    )

    skill_score = rule_based["skills"]["score"]
    experience_score = rule_based["experience"]["score"]
    role_score = rule_based["preferred_role"]["score"]

    # Hybrid weights:
    # Semantic 50%, Skills 30%, Experience 10%, Role 10%.

    semantic_contribution = semantic_score * 0.50
    skill_contribution = skill_score * 0.30
    experience_contribution = experience_score * 0.10
    role_contribution = role_score * 0.10

    total_score = round(
        semantic_contribution
        + skill_contribution
        + experience_contribution
        + role_contribution,
        2,
    )

    return {
        "total_score": total_score,
        "semantic": {
            "score": semantic_score,
            "weight": 50,
            "contribution": round(
                semantic_contribution, 2
            ),
        },
        "skills": {
            "score": skill_score,
            "weight": 30,
            "contribution": round(
                skill_contribution, 2
            ),
        },
        "experience": {
            "score": experience_score,
            "weight": 10,
            "contribution": round(
                experience_contribution, 2
            ),
        },
        "preferred_role": {
            "score": role_score,
            "weight": 10,
            "contribution": round(
                role_contribution, 2
            ),
        },
    }