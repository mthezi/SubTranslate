"""Pydantic schemas for ModelProvider."""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional


class ProviderBase(BaseModel):
    name: str = Field(..., description="Provider name")
    base_url: str = Field(..., description="API base URL")
    api_key: str = Field(..., description="API key (write-only)")


class ProviderCreate(ProviderBase):
    pass


class ProviderUpdate(BaseModel):
    name: Optional[str] = Field(None, description="Provider name")
    base_url: Optional[str] = Field(None, description="API base URL")
    api_key: Optional[str] = Field(None, description="API key (write-only)")


class ProviderResponse(BaseModel):
    id: str = Field(..., description="Unique provider ID")
    name: str = Field(..., description="Provider name")
    base_url: str = Field(..., description="API base URL")
    # api_key is not returned for security reasons
    models_cache: Optional[List[str]] = Field(None, description="Cached list of available model IDs")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")

    model_config = {"from_attributes": True}
