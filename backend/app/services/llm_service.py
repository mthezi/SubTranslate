from openai import OpenAI
from typing import List, Dict, Optional, Generator
import httpx


class LLMService:
    """LLM 服务类，封装 OpenAI API 调用"""

    def __init__(self, base_url: str, api_key: str):
        """
        初始化 LLM 服务

        Args:
            base_url: API 基础 URL
            api_key: API Key
        """
        self.client = OpenAI(
            base_url=base_url,
            api_key=api_key,
            timeout=httpx.Timeout(60.0, connect=10.0)
        )

    def chat_completion(
        self,
        messages: List[Dict[str, str]],
        model: str = "gpt-3.5-turbo",
        temperature: float = 0.7,
        max_tokens: Optional[int] = None
    ) -> str:
        """
        聊天补全

        Args:
            messages: 消息列表
            model: 模型名称
            temperature: 温度参数
            max_tokens: 最大 token 数

        Returns:
            生成的文本
        """
        try:
            response = self.client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens
            )
            return response.choices[0].message.content
        except Exception as e:
            raise Exception(f"LLM API 调用失败: {str(e)}")

    def stream_completion(
        self,
        messages: List[Dict[str, str]],
        model: str = "gpt-3.5-turbo",
        temperature: float = 0.7,
        max_tokens: Optional[int] = None
    ) -> Generator[str, None, None]:
        """
        流式补全

        Args:
            messages: 消息列表
            model: 模型名称
            temperature: 温度参数
            max_tokens: 最大 token 数

        Yields:
            生成的文本片段
        """
        try:
            stream = self.client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature,
                max_tokens=max_tokens,
                stream=True
            )

            for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            raise Exception(f"LLM 流式调用失败: {str(e)}")

    def get_available_models(self) -> List[str]:
        """
        获取可用模型列表，失败时回退到默认列表（不抛异常）。

        Returns:
            模型名称列表
        """
        try:
            models = self.client.models.list()
            return [model.id for model in models.data]
        except Exception:
            # 某些 API 可能不支持列出模型，返回默认列表
            return ["gpt-3.5-turbo", "gpt-4", "gpt-4-turbo"]

    def get_available_models_strict(self) -> List[str]:
        """
        获取可用模型列表，失败时直接抛异常（用于验证凭据）。

        Returns:
            模型名称列表

        Raises:
            Exception: API Key 无效或网络不可达时抛出
        """
        models = self.client.models.list()
        return [model.id for model in models.data]

    def validate_api_key(self) -> bool:
        """
        验证 API Key 是否有效

        Returns:
            True 如果有效，False 否则
        """
        try:
            # 尝试列出模型来验证 API Key
            self.client.models.list()
            return True
        except Exception:
            return False


# 使用示例
if __name__ == "__main__":
    # 测试代码
    service = LLMService(
        base_url="https://api.openai.com/v1",
        api_key="your-api-key"
    )

    # 验证 API Key
    if service.validate_api_key():
        print("API Key is valid")

        # 测试聊天
        response = service.chat_completion([
            {"role": "user", "content": "Hello!"}
        ])
        print(f"Response: {response}")
    else:
        print("Invalid API Key")
