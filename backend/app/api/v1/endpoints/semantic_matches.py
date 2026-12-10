from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.database.session import get_db

from app.models.user import User

from app.config import settings

from app.schemas.semantic_match import (
    SemanticMatchResponse,
)

from app.services.semantic_recommendation_service import (
    get_semantic_recommendations,
)

router = APIRouter()


@router.get(
    "/",
    response_model=SemanticMatchResponse,
)
def semantic_matches(
    resume_id: UUID,
    min_score: float = Query(0, ge=0, le=100),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    if not settings.SEMANTIC_MATCHING_ENABLED:
        raise HTTPException(
            status_code=503,
            detail="Semantic matching is disabled.",
        )

    try:
        results = get_semantic_recommendations(
            db=db,
            user=current_user,
            resume_id=resume_id,
            min_score=min_score,
            limit=limit,
        )

        return {
            "resume_id": resume_id,
            "total_jobs": len(results),
            "results": results,
        }

    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        ) from exc