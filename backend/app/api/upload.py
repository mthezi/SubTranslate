"""API routes for file uploads."""
from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path
import uuid

from app.config import settings

router = APIRouter(prefix="/upload", tags=["upload"])

ALLOWED_VIDEO_EXTS = {".mp4", ".avi", ".mov", ".mkv", ".webm", ".flv", ".m4v"}
ALLOWED_SUBTITLE_EXTS = {".srt", ".vtt", ".txt"}
MAX_VIDEO_SIZE = 500 * 1024 * 1024   # 500 MB
MAX_SUBTITLE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/video")
async def upload_video(file: UploadFile = File(...)):
    """上传视频文件（最大 500MB）。"""
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_VIDEO_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported video format '{suffix}'. Allowed: {', '.join(ALLOWED_VIDEO_EXTS)}",
        )

    content = await file.read()
    if len(content) > MAX_VIDEO_SIZE:
        raise HTTPException(status_code=413, detail="File too large (max 500 MB)")

    file_id = str(uuid.uuid4())
    file_path = settings.UPLOAD_DIR / f"{file_id}{suffix}"
    file_path.write_bytes(content)

    return {
        "file_path": str(file_path),
        "file_name": file.filename,
        "file_size": len(content),
    }


@router.post("/subtitle")
async def upload_subtitle(file: UploadFile = File(...)):
    """上传字幕文件（SRT / VTT / TXT，最大 10MB）。"""
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_SUBTITLE_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported subtitle format '{suffix}'. Allowed: {', '.join(ALLOWED_SUBTITLE_EXTS)}",
        )

    content = await file.read()
    if len(content) > MAX_SUBTITLE_SIZE:
        raise HTTPException(status_code=413, detail="File too large (max 10 MB)")

    file_id = str(uuid.uuid4())
    file_path = settings.UPLOAD_DIR / f"{file_id}{suffix}"
    file_path.write_bytes(content)

    return {
        "file_path": str(file_path),
        "file_name": file.filename,
        "file_size": len(content),
    }
