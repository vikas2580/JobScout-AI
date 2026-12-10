from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.notification import Notification


def create_notification(
    db: Session,
    user_id: UUID,
    title: str,
    message: str,
    data: dict | None = None,
):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        data=data or {},
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return notification


def list_notifications(
    db: Session,
    user_id: UUID,
    skip: int = 0,
    limit: int = 20,
):
    return db.scalars(
        select(Notification)
        .where(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .offset(skip)
        .limit(limit)
    ).all()


def mark_notification_read(
    db: Session,
    user_id: UUID,
    notification_id: UUID,
):
    notification = db.scalar(
        select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == user_id,
        )
    )

    if notification is None:
        return None

    notification.is_read = True

    db.commit()
    db.refresh(notification)

    return notification