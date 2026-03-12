"""SubtitleEntry database model."""
import uuid
from sqlalchemy import Column, String, Integer, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class SubtitleEntry(Base):
    """Subtitle entry (a single subtitle line) belonging to a translation task."""

    __tablename__ = "subtitle_entries"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String, ForeignKey("translation_tasks.id", ondelete="CASCADE"), nullable=False)
    index = Column(Integer, nullable=False)
    start_time = Column(String, nullable=False)
    end_time = Column(String, nullable=False)
    source_text = Column(String, nullable=False)
    translated_text = Column(String, nullable=True)
    segment_id = Column(Integer, nullable=True)

    # Relationships
    task = relationship("TranslationTask", back_populates="subtitle_entries")
