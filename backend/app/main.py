import asyncio
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.auth import router as auth_router
from app.routes.chat import router as chat_router
from app.routes.uploads import router as uploads_router
from app.routes.dashboard import router as dashboard_router
from app.services.file_storage import cleanup_expired_uploads


load_dotenv()

CLEANUP_INTERVAL_SECONDS = 24 * 60 * 60


async def _periodic_upload_cleanup() -> None:
    while True:
        await asyncio.sleep(CLEANUP_INTERVAL_SECONDS)
        await asyncio.to_thread(cleanup_expired_uploads)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Remove uploads older than UPLOAD_RETENTION_DAYS, then keep doing it daily.
    await asyncio.to_thread(cleanup_expired_uploads)
    cleanup_task = asyncio.create_task(_periodic_upload_cleanup())
    try:
        yield
    finally:
        cleanup_task.cancel()


app = FastAPI(lifespan=lifespan)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Business Analysis Dashboard"
    }


# Read frontend URLs from .env
frontend_urls = os.getenv(
    "FRONTEND_URLS",
    "http://localhost:3000"
)

# Convert comma-separated string into a Python list
allowed_origins = [
    url.strip()
    for url in frontend_urls.split(",")
    if url.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "AI Business Analysis Dashboard Backend is running!"
    }

app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    uploads_router,
    prefix="/files",
    tags=["Files"]
)

app.include_router(
    chat_router,
    tags=["Chat"]
)

app.include_router(dashboard_router, tags=["Dashboard"])