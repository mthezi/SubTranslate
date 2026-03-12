"""API routes for translation task management."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.models.task import TranslationTask
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/")
def list_tasks(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    db: Session = Depends(get_db),
):
    """获取任务列表（分页）。"""
    offset = (page - 1) * limit
    total = db.query(TranslationTask).count()
    tasks = (
        db.query(TranslationTask)
        .order_by(TranslationTask.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    return {"items": tasks, "total": total, "page": page, "limit": limit}


@router.post("/", response_model=TaskResponse, status_code=201)
def create_task(data: TaskCreate, db: Session = Depends(get_db)):
    """创建新翻译任务。"""
    task = TranslationTask(
        id=str(uuid.uuid4()),
        status="pending",
        input_type=data.input_type,
        source_file_name=data.source_file_name,
        video_url=data.video_url,
        target_language=data.target_language,
        target_region=data.target_region,
        translation_model_id=data.translation_model_id,
        glossary_model_id=data.glossary_model_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: str, db: Session = Depends(get_db)):
    """获取单个任务详情。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(task_id: str, data: TaskUpdate, db: Session = Depends(get_db)):
    """更新任务信息。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)

    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: str, db: Session = Depends(get_db)):
    """删除任务及其关联数据。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(task)
    db.commit()


@router.post("/{task_id}/retry", response_model=TaskResponse)
def retry_task(task_id: str, db: Session = Depends(get_db)):
    """重试失败的任务。"""
    task = db.query(TranslationTask).filter(TranslationTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    if task.status != "failed":
        raise HTTPException(status_code=400, detail="Only failed tasks can be retried")

    task.status = "pending"
    task.completed_segments = 0
    db.commit()
    db.refresh(task)
    return task
