from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.session import get_db


router = APIRouter()


@router.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "JobScout AI",
        "message": "Backend is running successfully"
    }


@router.get("/health/database", tags=["Health"])
def database_health_check(
    db: Session = Depends(get_db)
):
    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "PostgreSQL",
            "message": "Database connection successful"
        }

    except Exception:
        return {
            "status": "unhealthy",
            "database": "PostgreSQL",
            "message": "Database connection failed"
        }
