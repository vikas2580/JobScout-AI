from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import joinedload

from app.models.notification import Notification
from app.models.user import User
from app.services.notification_delivery_service import (
    send_email_notification,
    send_sms_notification,
)
from app.tasks.celery_app import celery_app
from app.database.session import SessionLocal
from app.services.job_service import sync_greenhouse_jobs


@celery_app.task(
    name="app.tasks.sync_greenhouse_jobs",
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_kwargs={"max_retries": 3},
)
def sync_greenhouse_jobs_task():

    db = SessionLocal()

    try:
        return sync_greenhouse_jobs(db)

    finally:
        db.close()


@celery_app.task(
    bind=True,
    name="app.tasks.deliver_notification",
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_kwargs={"max_retries": 3},
)
def deliver_notification_task(self, notification_id: str):
    db = SessionLocal()

    try:
        notification = db.scalar(
            select(Notification)
            .options(joinedload(Notification.user))
            .where(Notification.id == UUID(notification_id))
        )

        if notification is None:
            return {"status": "not_found"}

        user = notification.user
        errors = []

        # Email delivery
        if notification.email_status not in ("sent", "skipped"):
            if not user.email_notifications_enabled:
                notification.email_status = "skipped"

            elif not user.email:
                notification.email_status = "skipped"

            else:
                try:
                    send_email_notification(
                        recipient=user.email,
                        subject=notification.title,
                        body=notification.message,
                    )
                    notification.email_status = "sent"

                except Exception as exc:
                    notification.email_status = "failed"
                    notification.delivery_error = (
                        f"Email: {str(exc)[:1000]}"
                    )
                    errors.append(str(exc))

            db.commit()

        # SMS delivery
        if notification.sms_status not in ("sent", "skipped"):
            if not user.sms_notifications_enabled:
                notification.sms_status = "skipped"

            elif not user.phone_number:
                notification.sms_status = "skipped"

            else:
                try:
                    send_sms_notification(
                        recipient=user.phone_number,
                        body=notification.message,
                    )
                    notification.sms_status = "sent"

                except Exception as exc:
                    notification.sms_status = "failed"
                    notification.delivery_error = (
                        f"SMS: {str(exc)[:1000]}"
                    )
                    errors.append(str(exc))

            db.commit()

        if errors:
            raise RuntimeError(
                "Notification delivery failed: " + "; ".join(errors)
            )

        return {
            "notification_id": notification_id,
            "email_status": notification.email_status,
            "sms_status": notification.sms_status,
        }

    finally:
        db.close()
        