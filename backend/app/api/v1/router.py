from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    health,
    jobs,
    matches,
    resumes,
)

from app.api.v1.endpoints import (
    recommendations,
    saved_jobs,
    notifications,
    tasks,
    semantic_matches,
)


api_router = APIRouter()

api_router.include_router(
    health.router,
)

api_router.include_router(
    auth.router,
    prefix="/auth",
    tags=["Authentication"],
)

api_router.include_router(
    resumes.router,
    prefix="/resumes",
    tags=["Resumes"],
)

api_router.include_router(
    jobs.router,
    prefix="/jobs",
    tags=["Jobs"],
)

api_router.include_router(
    matches.router,
    prefix="/matches",
    tags=["Job Matching"],
)

api_router.include_router(
    recommendations.router,
    prefix="/recommendations",
    tags=["Recommendations"],
)

api_router.include_router(
    saved_jobs.router,
    prefix="/saved-jobs",
    tags=["Saved Jobs"],
)

api_router.include_router(
    notifications.router,
    prefix="/notifications",
    tags=["Notifications"],
)

api_router.include_router(
    tasks.router,
    prefix="/tasks",
    tags=["Background Tasks"],
)

api_router.include_router(
    semantic_matches.router,
    prefix="/semantic-matches",
    tags=["Semantic AI Matching"],
)