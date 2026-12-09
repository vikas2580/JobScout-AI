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