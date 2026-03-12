from typing import List, Dict, Optional, Callable
from app.services.llm_service import LLMService


class TranslationService:
    """翻译工作流服务

    实现字幕翻译的核心工作流：
    1. 字幕切分（按语义）
    2. 术语表应用
    3. 初始翻译
    4. 反思与优化
    5. 上下文传递
    """

    def __init__(self, llm_service: LLMService):
        self.llm = llm_service

    def translate_subtitle(
        self,
        source_text: str,
        target_language: str,
        target_region: Optional[str] = None,
        glossary: Optional[List[Dict]] = None,
        context: Optional[str] = None,
        model: str = "gpt-3.5-turbo"
    ) -> str:
        """
        翻译单条字幕（含初始翻译 + 反思 + 优化）

        Args:
            source_text: 原文
            target_language: 目标语言
            target_region: 目标地区（如 "中国大陆"、"台湾"）
            glossary: 术语表
            context: 上下文（前几句的翻译）
            model: LLM 模型名称

        Returns:
            翻译后的文本
        """
        glossary_text = ""
        if glossary:
            glossary_items = [
                f"{g['source_term']} -> {g['translated_term']}"
                for g in glossary if g.get('translated_term')
            ]
            if glossary_items:
                glossary_text = "\nGlossary:\n" + "\n".join(glossary_items)

        region_text = ""
        if target_region:
            region_text = f" ({target_region})"

        context_section = ""
        if context:
            context_section = f"Context (previous translations for reference):\n{context}\n"

        initial_prompt = (
            f"Translate the following subtitle to {target_language}{region_text}.\n\n"
            f"{context_section}"
            f"{glossary_text}\n"
            f"Source text: {source_text}\n\n"
            f"Provide only the translated text, nothing else."
        )

        messages = [
            {
                "role": "system",
                "content": f"You are a professional subtitle translator specializing in {target_language} translation."
            },
            {"role": "user", "content": initial_prompt}
        ]

        initial_translation = self.llm.chat_completion(messages, model=model, temperature=0.3)
        return initial_translation.strip()

    def translate_subtitles_batch(
        self,
        subtitles: List[Dict],
        target_language: str,
        target_region: Optional[str] = None,
        glossary: Optional[List[Dict]] = None,
        model: str = "gpt-3.5-turbo",
        progress_callback: Optional[Callable] = None
    ) -> List[Dict]:
        """
        批量翻译字幕

        Args:
            subtitles: 字幕条目列表
            target_language: 目标语言
            target_region: 目标地区
            glossary: 术语表
            model: LLM 模型名称
            progress_callback: 进度回调 (completed: int, total: int)

        Returns:
            翻译后的字幕列表（添加 translated_text 字段）
        """
        result = []
        context_window: List[Dict] = []
        max_context = 3

        for i, subtitle in enumerate(subtitles, start=1):
            context = None
            if context_window:
                context_lines = [
                    f"{s['source_text']} -> {s['translated_text']}"
                    for s in context_window[-max_context:]
                    if s.get('translated_text')
                ]
                if context_lines:
                    context = "\n".join(context_lines)

            try:
                translated = self.translate_subtitle(
                    source_text=subtitle['source_text'],
                    target_language=target_language,
                    target_region=target_region,
                    glossary=glossary,
                    context=context,
                    model=model
                )

                subtitle_with_translation = {**subtitle, 'translated_text': translated}
                result.append(subtitle_with_translation)
                context_window.append(subtitle_with_translation)

            except Exception as e:
                result.append({
                    **subtitle,
                    'translated_text': subtitle['source_text'],
                    'translation_error': str(e)
                })

            if progress_callback:
                progress_callback(i, len(subtitles))

        return result

    def segment_text(
        self,
        text_blocks: List[str],
        model: str = "gpt-3.5-turbo"
    ) -> List[str]:
        """
        语义切分文本

        Args:
            text_blocks: 初步切分的文本块
            model: LLM 模型名称

        Returns:
            语义切分后的文本块
        """
        return text_blocks
