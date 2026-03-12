"""API routes for glossary management."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel, Field
import uuid

from app.database import get_db
from app.models.task import TranslationTask
from app.models.glossary import GlossaryEntry
from app.schemas.glossary import GlossaryEntryResponse

router = APIRouter(tags=["glossary"])


class GlossaryEntryInput(BaseModel):
    id: Optional[str] = None
    source_term: str = Field(..., description="Original term")
    translated_term: Optional[str] = Field(None, description="Translated term")


class GlossaryUpdate(BaseModel):
    entries: List[GlossaryEntryInput]


@router.get("/tasks/{task_id}/glossary", response_model=List[GlossaryEntryResponse])
def get_glossary(task_id: str, db: Session = Depends(get_db)):
    """获取任务术语表。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task.glossary_entries


@router.put("/tasks/{task_id}/glossary", response_model=List[GlossaryEntryResponse])
def update_glossary(task_id: str, data: GlossaryUpdate, db: Session = Depends(get_db)):
    """全量替换任务术语表。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # 删除现有条目，重新插入
    db.query(GlossaryEntry).filter(GlossaryEntry.task_id == task_id).delete()

    new_entries = []
    for item in data.entries:
        entry = GlossaryEntry(
            id=item.id or str(uuid.uuid4()),
            task_id=task_id,
            source_term=item.source_term,
            translated_term=item.translated_term,
        )
        db.add(entry)
        new_entries.append(entry)

    db.commit()
    for e in new_entries:
        db.refresh(e)
    return new_entries


@router.post("/tasks/{task_id}/glossary/confirm")
def confirm_glossary(task_id: str, db: Session = Depends(get_db)):
    """确认术语表，触发翻译流程。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.status != "glossary_review":
        raise HTTPException(
            status_code=400,
            detail=f"Task is not in glossary_review stage (current: {task.status})",
        )

    task.status = "translating"
    db.commit()
    return {"message": "Glossary confirmed, translation will start shortly"}
