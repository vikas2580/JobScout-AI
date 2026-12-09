from fastapi import APIRouter, Depends

from app.api.dependencies import get_current_user
from app.models.user import User
from app.tasks.job_tasks import sync_greenhouse_jobs_task

router = APIRouter()


@router.post(
    "/sync-jobs",
    status_code=202,
)
def enqueue_job_sync(
    current_user: User = Depends(get_current_user),
):
    task = sync_greenhouse_jobs_task.delay()

    return {
        "task_id": task.id,
        "status": "queued",
    }