from typing import List
import re


class SubtitleEntry:
    """字幕条目"""
    def __init__(self, index: int, start_time: str, end_time: str, text: str):
        self.index = index
        self.start_time = start_time  # 格式: "00:00:00,000"
        self.end_time = end_time
        self.text = text.strip()

    def to_dict(self):
        return {
            'index': self.index,
            'start_time': self.start_time,
            'end_time': self.end_time,
            'text': self.text
        }


def _read_file(file_path: str) -> str:
    """读取文件内容，自动处理 UTF-8 with BOM 等编码"""
    for encoding in ('utf-8-sig', 'utf-8', 'gbk', 'latin-1'):
        try:
            with open(file_path, 'r', encoding=encoding) as f:
                return f.read()
        except (UnicodeDecodeError, LookupError):
            continue
    # 最后回退：忽略无法解码的字符
    with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
        return f.read()


def parse_srt(file_path: str) -> List[SubtitleEntry]:
    """
    解析 SRT 格式字幕文件

    Args:
        file_path: SRT 文件路径

    Returns:
        字幕条目列表
    """
    entries = []
    content = _read_file(file_path)

    # SRT 格式：序号 -> 时间 -> 文本 -> 空行
    # 使用正则分割以兼容 \r\n 和 \n
    blocks = re.split(r'\r?\n\r?\n', content.strip())

    for block in blocks:
        lines = re.split(r'\r?\n', block)
        if len(lines) >= 3:
            try:
                index = int(lines[0].strip())
                time_line = lines[1].strip()
                text = '\n'.join(lines[2:])

                # 解析时间：00:00:00,000 --> 00:00:00,000
                times = time_line.split(' --> ')
                if len(times) == 2:
                    start_time = times[0].strip()
                    end_time = times[1].strip()
                    entries.append(SubtitleEntry(index, start_time, end_time, text))
            except (ValueError, IndexError):
                continue

    return entries


def parse_vtt(file_path: str) -> List[SubtitleEntry]:
    """
    解析 WebVTT 格式字幕文件

    Args:
        file_path: VTT 文件路径

    Returns:
        字幕条目列表
    """
    entries = []
    content = _read_file(file_path)
    lines = re.split(r'\r?\n', content)

    index = 1
    i = 0
    while i < len(lines):
        line = lines[i].strip()

        # 跳过 WEBVTT 头部、NOTE 块、空行
        if line.startswith('WEBVTT') or line.startswith('NOTE') or line == '':
            i += 1
            continue

        # 跳过可选的 cue 标识符（不含 --> 的纯文本行）
        if '-->' not in line:
            i += 1
            continue

        # 查找时间戳行（可能含有 cue 设置，如 align:start）
        time_part = line.split()[0] + ' --> ' + line.split('-->')[1].split()[0] if line.split('-->')[1].strip() else line
        times = line.split(' --> ')
        if len(times) >= 2:
            # VTT 时间格式：00:00:00.000 或 00:00.000（分:秒形式）
            raw_start = times[0].strip()
            # end 部分可能跟着 cue 设置（如 position:10%）
            raw_end = times[1].strip().split()[0]

            start_time = raw_start.replace('.', ',')
            end_time = raw_end.replace('.', ',')

            # 读取文本（直到空行）
            text_lines = []
            i += 1
            while i < len(lines) and lines[i].strip() != '':
                # 去除 VTT 行内标签如 <c>, <b>, <i>, <00:00:00.000>
                clean_line = re.sub(r'<[^>]+>', '', lines[i].strip())
                text_lines.append(clean_line)
                i += 1

            text = '\n'.join(text_lines)
            if text:
                entries.append(SubtitleEntry(index, start_time, end_time, text))
                index += 1
        else:
            i += 1

    return entries


def parse_txt(file_path: str) -> List[SubtitleEntry]:
    """
    解析纯文本格式（每行一句）

    Args:
        file_path: TXT 文件路径

    Returns:
        字幕条目列表（时间戳为空）
    """
    entries = []
    content = _read_file(file_path)
    lines = re.split(r'\r?\n', content)

    for i, line in enumerate(lines, start=1):
        text = line.strip()
        if text:
            entries.append(SubtitleEntry(i, '', '', text))

    return entries


def export_srt(entries: List[SubtitleEntry]) -> str:
    """
    导出为 SRT 格式

    Args:
        entries: 字幕条目列表

    Returns:
        SRT 格式字符串
    """
    output = []
    for entry in entries:
        output.append(str(entry.index))
        output.append(f"{entry.start_time} --> {entry.end_time}")
        output.append(entry.text)
        output.append('')  # 空行

    return '\n'.join(output)


def export_vtt(entries: List[SubtitleEntry]) -> str:
    """
    导出为 WebVTT 格式

    Args:
        entries: 字幕条目列表

    Returns:
        WebVTT 格式字符串
    """
    output = ['WEBVTT', '']
    for entry in entries:
        # VTT 使用点号而不是逗号
        start = entry.start_time.replace(',', '.')
        end = entry.end_time.replace(',', '.')

        output.append(f"{start} --> {end}")
        output.append(entry.text)
        output.append('')

    return '\n'.join(output)


def export_txt(entries: List[SubtitleEntry]) -> str:
    """
    导出为纯文本格式

    Args:
        entries: 字幕条目列表

    Returns:
        纯文本字符串（仅文本内容）
    """
    return '\n'.join(entry.text for entry in entries)
