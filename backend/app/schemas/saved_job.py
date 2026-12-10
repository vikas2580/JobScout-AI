from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.schemas.job import JobResponse


class SavedJobResponse(BaseModel):
    id: UUID
    job: JobResponse
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)