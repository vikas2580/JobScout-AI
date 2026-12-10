
import logging
from uuid import UUID

from sqlalchemy.orm import Session

from app.services.notification_service import create_notification

logger = logging.getLogger(__name__)


def dispatch_notification(
    db: Session,
    user_id: UUID,
    title: str,
    message: str,
    data: dict | None = None,
):
    # Save in-app notification first.
    notification = create_notification(
        db=db,
        user_id=user_id,
        title=title,
        message=message,
        data=data or {},
    )

    # Queue email and SMS delivery.
    try:
        from app.tasks.job_tasks import deliver_notification_task

        deliver_notification_task.delay(str(notification.id))

    except Exception:
        # Keep the in-app notification even if Redis is temporarily down.
        logger.exception(
            "Could not queue notification delivery: %s",
            notification.id,
        )

    return notification
