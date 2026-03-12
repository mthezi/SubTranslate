import yt_dlp
import os
from typing import Optional, Callable, Dict
from pathlib import Path


class VideoService:
    """视频下载服务"""

    def __init__(self, output_dir: str = "./downloads"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def get_video_info(self, url: str) -> Dict:
        """
        获取视频信息

        Args:
            url: 视频 URL

        Returns:
            视频信息字典（title, duration, uploader 等）
        """
        opts = {
            'quiet': True,
            'no_warnings': True,
        }

        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                info = ydl.extract_info(url, download=False)
                return {
                    'title': info.get('title', '未知标题'),
                    'duration': info.get('duration', 0),
                    'uploader': info.get('uploader', '未知'),
                    'thumbnail': info.get('thumbnail'),
                }
        except Exception as e:
            raise Exception(f"获取视频信息失败: {str(e)}")

    def download_video(
        self,
        url: str,
        output_filename: Optional[str] = None,
        progress_callback: Optional[Callable] = None
    ) -> str:
        """
        下载视频

        Args:
            url: 视频 URL
            output_filename: 输出文件名（不含扩展名）
            progress_callback: 进度回调函数，接受 (percent: float, speed: str)

        Returns:
            下载后的文件路径
        """
        if not output_filename:
            output_filename = "%(title)s.%(ext)s"

        output_path = str(self.output_dir / output_filename)
        downloaded_path = [None]

        def progress_hook(d):
            if d['status'] == 'downloading':
                if progress_callback and '_percent_str' in d:
                    percent = float(d['_percent_str'].replace('%', '').strip())
                    speed = d.get('_speed_str', '未知')
                    progress_callback(percent, speed)
            elif d['status'] == 'finished':
                downloaded_path[0] = d['filename']

        opts = {
            'format': 'bestaudio/best',  # 优先下载最佳音频（ASR 用）
            'outtmpl': output_path,
            'progress_hooks': [progress_hook],
            'quiet': True,
            'no_warnings': True,
        }

        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                ydl.download([url])
            return downloaded_path[0] or output_path
        except Exception as e:
            raise Exception(f"视频下载失败: {str(e)}")
