import json
import re
from typing import List, Dict

from app.services.llm_service import LLMService


class GlossaryService:
    """术语表生成服务，用于提取并统一翻译专业术语"""

    def __init__(self, llm_service: LLMService):
        """
        初始化术语表服务

        Args:
            llm_service: LLM 服务实例
        """
        self.llm = llm_service

    def extract_glossary(
        self,
        subtitles: List[Dict],
        target_language: str,
        model: str = "gpt-3.5-turbo"
    ) -> List[Dict]:
        """
        从字幕中提取术语表

        Args:
            subtitles: 字幕条目列表，每条包含 source_text 字段
            target_language: 目标语言
            model: LLM 模型名称

        Returns:
            术语表列表，每项包含 source_term 和 translated_term
        """
        # 取前 50 条字幕合并为文本，避免超出 token 限制
        all_text = ' '.join([s['source_text'] for s in subtitles[:50]])

        prompt = f"""Please analyze the following subtitle text and extract key terms, proper nouns, \
technical terms, and specialized vocabulary that should be consistently translated.

Subtitle text:
{all_text}

Target language: {target_language}

Provide a JSON list of terms with their translations. Format:
[
  {{"source_term": "original term", "translated_term": "translation"}},
  ...
]

Extract 10-20 most important terms. Only include terms that are technical, specialized, \
or require specific translation choices. Common everyday words should not be included."""

        messages = [
            {
                "role": "system",
                "content": "You are a professional translator specializing in subtitle translation."
            },
            {"role": "user", "content": prompt}
        ]

        try:
            response = self.llm.chat_completion(messages, model=model, temperature=0.3)

            # 从响应中提取 JSON 数组部分
            json_match = re.search(r'\[.*\]', response, re.DOTALL)
            if json_match:
                glossary = json.loads(json_match.group())
                return glossary
            else:
                return []
        except Exception as e:
            # 提取失败时返回空列表，不影响主翻译流程
            print(f"术语表提取失败: {e}")
            return []
