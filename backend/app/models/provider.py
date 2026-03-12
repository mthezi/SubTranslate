"""ModelProvider database model."""
import uuid
from sqlalchemy import Column, String, DateTime, LargeBinary, JSON
from sqlalchemy.sql import func

from app.database import Base


class ModelProvider(Base):
    """Model provider configuration (e.g., OpenAI, DeepSeek)."""

    __tablename__ = "model_providers"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    base_url = Column(String, nullable=False)
    api_key_encrypted = Column(LargeBinary, nullable=False)
    models_cache = Column(JSON, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
