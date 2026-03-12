"""Pydantic schemas for TranslationTask."""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum


class TaskStatus(str, Enum):
    pending = "pending"
    downloading = "downloading"
    extracting = "extracting"
    segmenting = "segmenting"
    glossary_review = "glossary_review"
    translating = "translating"
    completed = "completed"
    failed = "failed"


class InputType(str, Enum):
    subtitle_only = "subtitle_only"
    video_upload = "video_upload"
    video_url = "video_url"


class TaskBase(BaseModel):
    input_type: InputType = Field(..., description="Source input type")
    source_file_name: Optional[str] = Field(None, description="Original uploaded file name")
    video_url: Optional[str] = Field(None, description="Remote video URL for download")
    target_language: str = Field(..., description="Target translation language code")
    target_region: Optional[str] = Field(None, description="Target regional variant (e.g. zh-TW)")
    translation_model_id: Optional[str] = Field(None, description="Provider ID used for translation")
    glossary_model_id: Optional[str] = Field(None, description="Provider ID used for glossary extraction")


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    status: Optional[TaskStatus] = Field(None, description="Task status")
    target_language: Optional[str] = Field(None, description="Target translation language code")
    target_region: Optional[str] = Field(None, description="Target regional variant")
    translation_model_id: Optional[str] = Field(None, description="Provider ID used for translation")
    glossary_model_id: Optional[str] = Field(None, description="Provider ID used for glossary extraction")
    total_segments: Optional[int] = Field(None, description="Total number of subtitle segments")
    completed_segments: Optional[int] = Field(None, description="Number of translated segments")


class TaskResponse(BaseModel):
    id: str = Field(..., description="Unique task ID")
    status: TaskStatus = Field(..., description="Current task status")
    input_type: InputType = Field(..., description="Source input type")
    source_file_name: Optional[str] = Field(None, description="Original uploaded file name")
    video_url: Optional[str] = Field(None, description="Remote video URL")
    video_file_path: Optional[str] = Field(None, description="Local path to downloaded video")
    subtitle_file_path: Optional[str] = Field(None, description="Local path to extracted subtitle")
    target_language: str = Field(..., description="Target translation language code")
    target_region: Optional[str] = Field(None, description="Target regional variant")
    translation_model_id: Optional[str] = Field(None, description="Provider ID used for translation")
    glossary_model_id: Optional[str] = Field(None, description="Provider ID used for glossary extraction")
    total_segments: Optional[int] = Field(None, description="Total number of subtitle segments")
    completed_segments: Optional[int] = Field(None, description="Number of translated segments")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    model_config = {"from_attributes": True}
