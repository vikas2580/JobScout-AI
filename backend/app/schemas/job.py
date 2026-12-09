from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class JobResponse(BaseModel):
    id: UUID
    title: str
    company: str
    location: str | None
    description: str | None
    source: str
    external_id: str
    apply_url: str
    is_active: bool
    posted_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class JobSyncResponse(BaseModel):
    boards_processed: int
    jobs_fetched: int
    jobs_inserted: int
    jobs_updated: int
    errors: list[str]
