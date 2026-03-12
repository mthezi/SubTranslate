"""API routes package — registers all sub-routers."""
from fastapi import APIRouter

from app.api.providers import router as providers_router
from app.api.tasks import router as tasks_router
from app.api.upload import router as upload_router
from app.api.glossary import router as glossary_router
from app.api.subtitles import router as subtitles_router
from app.api.validate import router as validate_router

# Main API router (mounted at /api in main.py)
api_router = APIRouter()

api_router.include_router(validate_router)   # 必须在 providers_router 前，避免路径冲突
api_router.include_router(providers_router)
api_router.include_router(tasks_router)
api_router.include_router(upload_router)
api_router.include_router(glossary_router)
api_router.include_router(subtitles_router)


@api_router.get("/health")
async def api_health_check():
    """API health check."""
    return {"status": "ok"}
