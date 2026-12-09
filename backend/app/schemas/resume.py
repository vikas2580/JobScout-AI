
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ResumeResponse(BaseModel):
    id: UUID
    file_name: str
    extracted_text: str | None
    skills: list[str]
    experience_years: float
    preferred_roles: list[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
