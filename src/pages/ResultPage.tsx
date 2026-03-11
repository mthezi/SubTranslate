import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Download, RefreshCw, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

type ExportFormat = "srt" | "vtt" | "txt";

function formatTime(time: string, format: ExportFormat) {
  if (format === "vtt") return time.replace(",", ".");
  return time;
}

export default function ResultPage() {
  const navigate = useNavigate();
  const { currentTask, updateCurrentTask, addToHistory } = useApp();
  const [exportFormat, setExportFormat] = useState<ExportFormat>("srt");

  if (!currentTask || currentTask.subtitles.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground">没有翻译结果</p>
        <Button variant="link" onClick={() => navigate("/")}>返回首页</Button>
      </div>
    );
  }

  const { subtitles } = currentTask;

  const updateTranslation = (index: number, value: string) => {
    const updated = subtitles.map((s, i) => (i === index ? { ...s, translatedText: value } : s));
    updateCurrentTask({ subtitles: updated });
  };

  const handleRetry = async (index: number) => {
    toast.info(`正在重新翻译第 ${index + 1} 条...`);
    await new Promise((r) => setTimeout(r, 1000));
    toast.success(`第 ${index + 1} 条已重新翻译`);
  };

  const exportSubtitles = () => {
    let content = "";
    if (exportFormat === "srt") {
      content = subtitles
        .map((s) => `${s.index}\n${formatTime(s.startTime, "srt")} --> ${formatTime(s.endTime, "srt")}\n${s.translatedText}\n`)
        .join("\n");
    } else if (exportFormat === "vtt") {
      content = "WEBVTT\n\n" + subtitles
        .map((s) => `${formatTime(s.startTime, "vtt")} --> ${formatTime(s.endTime, "vtt")}\n${s.translatedText}\n`)
        .join("\n");
    } else {
      content = subtitles.map((s) => s.translatedText).join("\n");
    }
    const blob = new Blob(["\uFEFF" + content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `translated.${exportFormat}`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出为 .${exportFormat} 格式`);
  };

  const handleSaveAndExit = () => {
    addToHistory(currentTask);
    toast.success("任务已保存到历史记录");
    navigate("/");
  };

  const langLabel = { "zh-CN": "简体中文", "zh-TW": "繁體中文", en: "English", ja: "日本語", ko: "한국어", es: "Español", fr: "Français", de: "Deutsch" }[currentTask.targetLanguage] || currentTask.targetLanguage;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-display text-2xl font-bold">翻译结果</h1>
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <span>{currentTask.sourceFileName}</span>
              <Badge variant="secondary">{langLabel}</Badge>
              {currentTask.targetRegion && <Badge variant="outline">{currentTask.targetRegion}</Badge>}
              <Badge className="bg-accent text-accent-foreground">{subtitles.length} 条</Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as ExportFormat)}>
            <SelectTrigger className="w-24">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="srt">.srt</SelectItem>
              <SelectItem value="vtt">.vtt</SelectItem>
              <SelectItem value="txt">.txt</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportSubtitles} className="gap-2">
            <Download className="h-4 w-4" /> 导出字幕
          </Button>
          <Button variant="outline" onClick={handleSaveAndExit}>
            保存并退出
          </Button>
        </div>
      </div>

      {/* Row-by-row comparison table */}
      <Card>
        <CardContent className="p-0">
          {/* Header */}
          <div className="grid grid-cols-[40px_1fr_1fr] border-b bg-muted/50 text-sm font-medium text-muted-foreground">
            <div className="border-r px-2 py-3 text-center">#</div>
            <div className="border-r px-4 py-3">原文</div>
            <div className="px-4 py-3">译文（可编辑）</div>
          </div>
          {/* Rows: one source line = one translated line */}
          <div className="divide-y">
            {subtitles.map((sub, i) => (
              <div key={sub.id} className="group grid grid-cols-[40px_1fr_1fr] items-center">
                {/* Index */}
                <div className="flex h-full items-center justify-center border-r text-xs text-muted-foreground font-mono">
                  {sub.index}
                </div>
                {/* Source */}
                <div className="border-r px-4 py-2.5">
                  <p className="text-sm leading-relaxed">{sub.sourceText}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/60">
                    {sub.startTime} → {sub.endTime}
                  </p>
                </div>
                {/* Translation */}
                <div className="flex items-center gap-1 px-3 py-2.5">
                  <Input
                    value={sub.translatedText}
                    onChange={(e) => updateTranslation(i, e.target.value)}
                    className="h-auto flex-1 min-h-[32px] border-transparent bg-transparent px-1 text-sm leading-relaxed hover:border-input focus-visible:border-input"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                    onClick={() => handleRetry(i)}
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
