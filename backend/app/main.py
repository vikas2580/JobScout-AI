
from fastapi import FastAPI

from app.config import settings
from app.api.v1.router import api_router


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "AI-powered job aggregation "
        "and resume matching platform."
    ),
    docs_url="/docs",
    redoc_url="/redoc"
)


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to JobScout AI",
        "version": settings.APP_VERSION,
        "docs": "/docs"
    }


app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX
)
