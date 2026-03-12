"""API routes for subtitle entry management and export."""
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session
from typing import List, Literal
from pydantic import BaseModel, Field
from typing import Optional

from app.database import get_db
from app.models.task import TranslationTask
from app.models.subtitle import SubtitleEntry
from app.schemas.subtitle import SubtitleEntryResponse
from app.utils.subtitle_parser import (
    SubtitleEntry as ParsedEntry,
    export_srt,
    export_vtt,
    export_txt,
)

router = APIRouter(tags=["subtitles"])


class SubtitleEntryUpdate(BaseModel):
    translated_text: str = Field(..., description="Updated translated text")


@router.get("/tasks/{task_id}/subtitles", response_model=List[SubtitleEntryResponse])
def get_subtitles(task_id: str, db: Session = Depends(get_db)):
    """获取任务的所有字幕条目（按索引排序）。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return (
        db.query(SubtitleEntry)
        .filter(SubtitleEntry.task_id == task_id)
        .order_by(SubtitleEntry.index)
        .all()
    )


@router.put("/tasks/{task_id}/subtitles/{idx}", response_model=SubtitleEntryResponse)
def update_subtitle(
    task_id: str, idx: int, data: SubtitleEntryUpdate, db: Session = Depends(get_db)
):
    """更新单条字幕的翻译文本。"""
    entry = (
        db.query(SubtitleEntry)
        .filter(SubtitleEntry.task_id == task_id, SubtitleEntry.index == idx)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Subtitle entry not found")

    entry.translated_text = data.translated_text
    db.commit()
    db.refresh(entry)
    return entry


@router.post("/tasks/{task_id}/subtitles/{idx}/retry", response_model=SubtitleEntryResponse)
def retry_subtitle(task_id: str, idx: int, db: Session = Depends(get_db)):
    """重新翻译单条字幕（清除现有翻译，等待后台任务重新处理）。"""
    entry = (
        db.query(SubtitleEntry)
        .filter(SubtitleEntry.task_id == task_id, SubtitleEntry.index == idx)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Subtitle entry not found")

    entry.translated_text = None
    db.commit()
    db.refresh(entry)
    return entry


@router.get("/tasks/{task_id}/export")
def export_subtitles(
    task_id: str,
    format: str = Query("srt", description="Export format: srt | vtt | txt"),
    db: Session = Depends(get_db),
):
    """导出字幕文件（SRT / VTT / TXT）。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    entries = (
        db.query(SubtitleEntry)
        .filter(SubtitleEntry.task_id == task_id)
        .order_by(SubtitleEntry.index)
        .all()
    )

    parsed = [
        ParsedEntry(
            index=e.index,
            start_time=e.start_time,
            end_time=e.end_time,
            text=e.translated_text or e.source_text,
        )
        for e in entries
    ]

    format = format.lower()
    if format == "srt":
        content = export_srt(parsed)
        media_type = "text/plain; charset=utf-8"
        filename = f"subtitles_{task_id}.srt"
    elif format == "vtt":
        content = export_vtt(parsed)
        media_type = "text/vtt; charset=utf-8"
        filename = f"subtitles_{task_id}.vtt"
    else:
        content = export_txt(parsed)
        media_type = "text/plain; charset=utf-8"
        filename = f"subtitles_{task_id}.txt"

    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
