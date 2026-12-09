from fastapi import FastAPI
from app.config import settings
from app.api.v1.router import api_router

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
)

@app.get("/")
def root():
    return {"message": "Welcome to JobScout AI"}

app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX
)
