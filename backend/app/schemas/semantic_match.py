from uuid import UUID

from pydantic import BaseModel

from app.schemas.job import JobResponse


class SemanticMatchItem(BaseModel):
    job: JobResponse
    match_score: float
    score_breakdown: dict


class SemanticMatchResponse(BaseModel):
    resume_id: UUID
    total_jobs: int
    results: list[SemanticMatchItem]