from fastapi import FastAPI
from app.config import settings
from app.api.v1.router import api_router
from app.core.logging_config import configure_logging
from app.middleware.request_logging import RequestLoggingMiddleware

configure_logging()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
)

app.add_middleware(RequestLoggingMiddleware)

@app.get("/")
def root():
    return {"message": "Welcome to JobScout AI"}

app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX
)
