"""Pydantic schemas for GlossaryEntry."""
from pydantic import BaseModel, Field
from typing import Optional


class GlossaryEntryBase(BaseModel):
    task_id: str = Field(..., description="Associated task ID")
    source_term: str = Field(..., description="Original term in source language")
    translated_term: Optional[str] = Field(None, description="Translated term in target language")


class GlossaryEntryCreate(GlossaryEntryBase):
    pass


class GlossaryEntryUpdate(BaseModel):
    source_term: Optional[str] = Field(None, description="Original term in source language")
    translated_term: Optional[str] = Field(None, description="Translated term in target language")


class GlossaryEntryResponse(BaseModel):
    id: str = Field(..., description="Unique glossary entry ID")
    task_id: str = Field(..., description="Associated task ID")
    source_term: str = Field(..., description="Original term in source language")
    translated_term: Optional[str] = Field(None, description="Translated term in target language")

    model_config = {"from_attributes": True}
