from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.job import JobResponse
from app.schemas.match import MatchScoreBreakdown


class JobRecommendationResponse(BaseModel):
    id: UUID
    resume_id: UUID
    job: JobResponse
    match_score: float
    score_breakdown: MatchScoreBreakdown
    recommendation_label: str
    reasons: list[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)