"""TranslationTask database model."""
import uuid
from sqlalchemy import Column, String, DateTime, Integer, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class TranslationTask(Base):
    """Translation task representing a full subtitle translation job."""

    __tablename__ = "translation_tasks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    # Status values: pending, downloading, extracting, segmenting, glossary_review,
    #                translating, completed, failed
    status = Column(String, nullable=False, default="pending")
    # Input type values: subtitle_only, video_upload, video_url
    input_type = Column(String, nullable=False)
    source_file_name = Column(String, nullable=True)
    video_url = Column(String, nullable=True)
    video_file_path = Column(String, nullable=True)
    subtitle_file_path = Column(String, nullable=True)
    target_language = Column(String, nullable=False)
    target_region = Column(String, nullable=True)
    translation_model_id = Column(String, ForeignKey("model_providers.id"), nullable=True)
    glossary_model_id = Column(String, ForeignKey("model_providers.id"), nullable=True)
    total_segments = Column(Integer, nullable=True, default=0)
    completed_segments = Column(Integer, nullable=True, default=0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    glossary_entries = relationship(
        "GlossaryEntry",
        back_populates="task",
        cascade="all, delete-orphan"
    )
    subtitle_entries = relationship(
        "SubtitleEntry",
        back_populates="task",
        cascade="all, delete-orphan"
    )
    translation_model = relationship(
        "ModelProvider",
        foreign_keys=[translation_model_id]
    )
    glossary_model = relationship(
        "ModelProvider",
        foreign_keys=[glossary_model_id]
    )
