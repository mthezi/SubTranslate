import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Download, RefreshCw, ChevronLeft, CheckCircle2 } from "lucide-react";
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
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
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
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")} className="shrink-0 rounded-xl hover:bg-secondary/60 transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight">翻译结果</h1>
              <CheckCircle2 className="h-5 w-5 text-success" />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground/80">{currentTask.sourceFileName}</span>
              <Badge variant="secondary" className="font-normal">{langLabel}</Badge>
              {currentTask.targetRegion && <Badge variant="outline" className="font-normal border-border/40">{currentTask.targetRegion}</Badge>}
              <Badge className="bg-primary/10 text-primary border-primary/15 font-normal">{subtitles.length} 条</Badge>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as ExportFormat)}>
            <SelectTrigger className="w-24 h-10 bg-secondary/30 border-border/60">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="srt">.srt</SelectItem>
              <SelectItem value="vtt">.vtt</SelectItem>
              <SelectItem value="txt">.txt</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportSubtitles} className="gap-2 gradient-primary hover:opacity-90 transition-all duration-200 border-0 shadow-glow-sm">
            <Download className="h-4 w-4" /> 导出字幕
          </Button>
          <Button variant="outline" onClick={handleSaveAndExit} className="border-border/60">
            保存并退出
          </Button>
        </div>
      </div>

      {/* Row-by-row comparison table */}
      <Card className="glass overflow-hidden">
        <CardContent className="p-0">
          {/* Header */}
          <div className="grid grid-cols-[48px_1fr_1fr] border-b border-border/40 bg-secondary/30 text-sm font-semibold text-muted-foreground">
            <div className="border-r border-border/30 px-2 py-3 text-center">#</div>
            <div className="border-r border-border/30 px-4 py-3">原文</div>
            <div className="px-4 py-3">译文（可编辑）</div>
          </div>
          {/* Rows */}
          <div className="divide-y divide-border/30">
            {subtitles.map((sub, i) => (
              <div key={sub.id} className="group grid grid-cols-[48px_1fr_1fr] items-center transition-colors duration-150 hover:bg-secondary/15">
                {/* Index */}
                <div className="flex h-full items-center justify-center border-r border-border/30 text-xs text-muted-foreground/40 font-mono tabular-nums">
                  {sub.index}
                </div>
                {/* Source */}
                <div className="border-r border-border/30 px-4 py-3.5">
                  <p className="text-sm leading-relaxed text-foreground/85">{sub.sourceText}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted-foreground/40">
                    {sub.startTime} → {sub.endTime}
                  </p>
                </div>
                {/* Translation */}
                <div className="flex items-center gap-1.5 px-3 py-3.5">
                  <Input
                    value={sub.translatedText}
                    onChange={(e) => updateTranslation(i, e.target.value)}
                    className="h-auto flex-1 min-h-[32px] border-transparent bg-transparent px-2 text-sm leading-relaxed transition-colors hover:border-border/40 focus-visible:border-primary/50 focus-visible:bg-card"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0 opacity-0 transition-all duration-200 group-hover:opacity-100 text-muted-foreground hover:text-primary"
                    onClick={() => handleRetry(i)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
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
