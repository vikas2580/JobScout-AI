from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.job import JobResponse


class MatchGenerateRequest(BaseModel):
    resume_id: UUID


class JobMatchResponse(BaseModel):
    id: UUID
    resume_id: UUID
    job: JobResponse
    match_score: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
