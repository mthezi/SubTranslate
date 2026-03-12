from openai import OpenAI
from typing import List, Dict, Optional
from pathlib import Path
import httpx


class ASRService:
    """ASR 语音识别服务（使用 Whisper API）"""

    def __init__(self, base_url: str, api_key: str):
        """
        初始化 ASR 服务

        Args:
            base_url: API 基础 URL
            api_key: API Key
        """
        self.client = OpenAI(
            base_url=base_url,
            api_key=api_key,
            timeout=httpx.Timeout(300.0, connect=10.0)  # ASR 需要更长时间
        )

    def transcribe_audio(
        self,
        audio_path: str,
        language: Optional[str] = None,
        model: str = "whisper-1"
    ) -> List[Dict]:
        """
        转录音频文件

        Args:
            audio_path: 音频/视频文件路径
            language: 音频语言（可选，如 'zh', 'en'）
            model: Whisper 模型名称

        Returns:
            带时间戳的字幕条目列表
        """
        audio_file_path = Path(audio_path)
        if not audio_file_path.exists():
            raise FileNotFoundError(f"音频文件不存在: {audio_path}")

        with open(audio_path, 'rb') as audio_file:
            params = {
                "model": model,
                "file": audio_file,
                "response_format": "verbose_json",
                "timestamp_granularities": ["segment"]
            }

            if language:
                params["language"] = language

            try:
                transcription = self.client.audio.transcriptions.create(**params)
            except Exception as e:
                raise Exception(f"音频转录失败: {str(e)}")

        # 转换为字幕条目格式
        entries = []
        for i, segment in enumerate(transcription.segments, start=1):
            # 将秒数转换为 SRT 时间格式
            start_time = self._seconds_to_time(segment['start'])
            end_time = self._seconds_to_time(segment['end'])

            entries.append({
                'index': i,
                'start_time': start_time,
                'end_time': end_time,
                'source_text': segment['text'].strip()
            })

        return entries

    def _seconds_to_time(self, seconds: float) -> str:
        """
        将秒数转换为 SRT 时间格式 (HH:MM:SS,mmm)

        Args:
            seconds: 秒数

        Returns:
            SRT 格式时间字符串
        """
        hours = int(seconds // 3600)
        minutes = int((seconds % 3600) // 60)
        secs = int(seconds % 60)
        millis = int((seconds % 1) * 1000)

        return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"
