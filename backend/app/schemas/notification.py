from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class NotificationCreate(BaseModel):
    title: str = Field(
        min_length=1,
        max_length=200,
    )

    message: str = Field(
        min_length=1,
        max_length=5000,
    )

    data: dict = Field(default_factory=dict)


class NotificationResponse(BaseModel):
    id: UUID
    title: str
    message: str
    data: dict
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
    email_status: str
    sms_status: str
    delivery_error: str | None