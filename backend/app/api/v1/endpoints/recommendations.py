from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.database.session import get_db
from app.models.user import User

from app.schemas.recommendation import (
    JobRecommendationResponse,
)

from app.services.recommendation_service import (
    get_recommendations,
)

router = APIRouter()


@router.get(
    "/",
    response_model=list[JobRecommendationResponse],
)
def list_recommendations(
    resume_id: UUID,
    min_score: float = Query(0, ge=0, le=100),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return get_recommendations(
            db=db,
            user=current_user,
            resume_id=resume_id,
            min_score=min_score,
            skip=skip,
            limit=limit,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        ) from exc