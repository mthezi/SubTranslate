"""GlossaryEntry database model."""
import uuid
from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class GlossaryEntry(Base):
    """Glossary entry belonging to a translation task."""

    __tablename__ = "glossary_entries"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String, ForeignKey("translation_tasks.id", ondelete="CASCADE"), nullable=False)
    source_term = Column(String, nullable=False)
    translated_term = Column(String, nullable=True)

    # Relationships
    task = relationship("TranslationTask", back_populates="glossary_entries")
