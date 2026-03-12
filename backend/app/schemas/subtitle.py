"""Pydantic schemas for SubtitleEntry."""
from pydantic import BaseModel, Field
from typing import Optional


class SubtitleEntryBase(BaseModel):
    task_id: str = Field(..., description="Associated task ID")
    index: int = Field(..., description="Subtitle entry index (1-based)")
    start_time: str = Field(..., description="Start timecode (HH:MM:SS,mmm)")
    end_time: str = Field(..., description="End timecode (HH:MM:SS,mmm)")
    source_text: str = Field(..., description="Original subtitle text")
    translated_text: Optional[str] = Field(None, description="Translated subtitle text")
    segment_id: Optional[str] = Field(None, description="Logical segment grouping ID")


class SubtitleEntryCreate(SubtitleEntryBase):
    pass


class SubtitleEntryUpdate(BaseModel):
    start_time: Optional[str] = Field(None, description="Start timecode")
    end_time: Optional[str] = Field(None, description="End timecode")
    source_text: Optional[str] = Field(None, description="Original subtitle text")
    translated_text: Optional[str] = Field(None, description="Translated subtitle text")
    segment_id: Optional[str] = Field(None, description="Logical segment grouping ID")


class SubtitleEntryResponse(BaseModel):
    id: str = Field(..., description="Unique subtitle entry ID")
    task_id: str = Field(..., description="Associated task ID")
    index: int = Field(..., description="Subtitle entry index (1-based)")
    start_time: str = Field(..., description="Start timecode (HH:MM:SS,mmm)")
    end_time: str = Field(..., description="End timecode (HH:MM:SS,mmm)")
    source_text: str = Field(..., description="Original subtitle text")
    translated_text: Optional[str] = Field(None, description="Translated subtitle text")
    segment_id: Optional[str] = Field(None, description="Logical segment grouping ID")

    model_config = {"from_attributes": True}
