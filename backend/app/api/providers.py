"""API routes for model provider management."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import uuid

from app.database import get_db
from app.models.provider import ModelProvider
from app.schemas.provider import ProviderCreate, ProviderUpdate, ProviderResponse
from app.utils.crypto import encrypt_api_key, decrypt_api_key
from app.services.llm_service import LLMService

router = APIRouter(prefix="/providers", tags=["providers"])


@router.get("/", response_model=List[ProviderResponse])
def list_providers(db: Session = Depends(get_db)):
    """获取所有模型供应商配置。"""
    return db.query(ModelProvider).all()


@router.post("/", response_model=ProviderResponse, status_code=201)
def create_provider(data: ProviderCreate, db: Session = Depends(get_db)):
    """创建新的模型供应商配置。"""
    provider = ModelProvider(
        id=str(uuid.uuid4()),
        name=data.name,
        base_url=data.base_url,
        api_key_encrypted=encrypt_api_key(data.api_key),
    )
    db.add(provider)
    db.commit()
    db.refresh(provider)
    return provider


@router.put("/{provider_id}", response_model=ProviderResponse)
def update_provider(
    provider_id: str, data: ProviderUpdate, db: Session = Depends(get_db)
):
    """更新模型供应商配置。"""
    provider = db.query(ModelProvider).filter(ModelProvider.id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")

    if data.name is not None:
        provider.name = data.name
    if data.base_url is not None:
        provider.base_url = data.base_url
    if data.api_key is not None:
        provider.api_key_encrypted = encrypt_api_key(data.api_key)
        # 清除模型缓存，因为可能连接到不同的 API
        provider.models_cache = None

    db.commit()
    db.refresh(provider)
    return provider


@router.delete("/{provider_id}", status_code=204)
def delete_provider(provider_id: str, db: Session = Depends(get_db)):
    """删除模型供应商配置。"""
    provider = db.query(ModelProvider).filter(ModelProvider.id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")
    db.delete(provider)
    db.commit()


@router.post("/{provider_id}/validate")
def validate_provider(provider_id: str, db: Session = Depends(get_db)):
    """验证模型供应商的 API Key 是否有效。"""
    provider = db.query(ModelProvider).filter(ModelProvider.id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")

    api_key = decrypt_api_key(provider.api_key_encrypted)
    service = LLMService(base_url=provider.base_url, api_key=api_key)

    is_valid = service.validate_api_key()
    return {
        "valid": is_valid,
        "message": "API Key is valid" if is_valid else "Invalid API Key or unreachable endpoint",
    }


@router.get("/{provider_id}/models")
def get_provider_models(provider_id: str, db: Session = Depends(get_db)):
    """获取供应商支持的模型列表。"""
    provider = db.query(ModelProvider).filter(ModelProvider.id == provider_id).first()
    if not provider:
        raise HTTPException(status_code=404, detail="Provider not found")

    # 优先返回缓存
    if provider.models_cache:
        return provider.models_cache

    # 从 API 获取
    api_key = decrypt_api_key(provider.api_key_encrypted)
    service = LLMService(base_url=provider.base_url, api_key=api_key)

    try:
        models = service.get_available_models()
        provider.models_cache = models
        db.commit()
        return models
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch models: {str(e)}")
