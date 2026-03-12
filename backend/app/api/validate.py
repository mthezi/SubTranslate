"""Endpoint for validating provider credentials without creating a record."""
from fastapi import APIRouter
from pydantic import BaseModel, Field
import httpx
from openai import OpenAI

router = APIRouter(tags=["providers"])


class ValidateCredentialsRequest(BaseModel):
    base_url: str = Field(..., description="API base URL")
    api_key: str = Field(..., description="API key to validate")


@router.post("/providers/validate-credentials")
def validate_credentials(data: ValidateCredentialsRequest):
    """
    在不创建供应商记录的情况下，验证 base_url + api_key 是否可用，并返回可用模型列表。
    使用较短的超时（15秒），快速反馈结果。
    """
    try:
        # 验证时使用短超时，快速失败
        client = OpenAI(
            base_url=data.base_url,
            api_key=data.api_key,
            timeout=httpx.Timeout(15.0, connect=5.0)
        )
        models = client.models.list()
        model_list = [model.id for model in models.data]
        return {"valid": True, "models": model_list, "message": "验证通过"}
    except httpx.TimeoutException:
        return {"valid": False, "models": [], "message": "连接超时，请检查网络或 API 地址是否正确"}
    except Exception as e:
        error_msg = str(e)
        # 友好化常见错误
        if "401" in error_msg or "Unauthorized" in error_msg or "invalid_api_key" in error_msg:
            return {"valid": False, "models": [], "message": "API Key 无效"}
        elif "404" in error_msg or "Not Found" in error_msg:
            return {"valid": False, "models": [], "message": "API 地址不正确（404）"}
        elif "Connection" in error_msg or "connect" in error_msg.lower():
            return {"valid": False, "models": [], "message": "无法连接到该地址，请检查 URL 是否正确"}
        else:
            return {"valid": False, "models": [], "message": f"验证失败：{error_msg}"}
