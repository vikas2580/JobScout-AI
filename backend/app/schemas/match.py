from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.job import JobResponse


class MatchGenerateRequest(BaseModel):
    resume_id: UUID


class MatchScoreComponent(BaseModel):
    score: float
    weight: int
    contribution: float


class MatchScoreBreakdown(BaseModel):
    total_score: float
    skills: MatchScoreComponent
    experience: MatchScoreComponent
    preferred_role: MatchScoreComponent


class JobMatchResponse(BaseModel):
    id: UUID
    resume_id: UUID
    job: JobResponse
    match_score: float
    score_breakdown: MatchScoreBreakdown
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)