import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Clock, ArrowRight, Loader2 } from "lucide-react";

export default function HistoryPage() {
  const { taskHistory, setCurrentTask } = useApp();
  const navigate = useNavigate();

  const statusLabels: Record<string, string> = {
    completed: "已完成",
    translating: "翻译中",
    glossary_review: "术语确认中",
    failed: "失败",
  };

  const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    completed: "default",
    translating: "secondary",
    glossary_review: "outline",
    failed: "destructive",
  };

  const langLabels: Record<string, string> = {
    "zh-CN": "简体中文", "zh-TW": "繁體中文", en: "English",
    ja: "日本語", ko: "한국어", es: "Español", fr: "Français", de: "Deutsch",
  };

  const openTask = (task: typeof taskHistory[0]) => {
    setCurrentTask(task);
    if (task.status === "completed") {
      navigate(`/task/${task.id}/result`);
    } else if (task.status === "glossary_review") {
      navigate(`/task/${task.id}/glossary`);
    }
    // translating tasks: clicking shows nothing actionable yet, but user can see progress
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">历史记录</h1>
        <p className="mt-1 text-sm text-muted-foreground">查看和管理历史翻译任务</p>
      </div>

      {taskHistory.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Clock className="mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm font-medium text-muted-foreground">暂无翻译记录</p>
            <p className="mt-1 text-xs text-muted-foreground">完成翻译任务后将自动保存到这里</p>
            <Button variant="link" className="mt-3" onClick={() => navigate("/")}>
              新建任务
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {taskHistory.map((task) => {
            const isTranslating = task.status === "translating";
            const progressPercent = task.totalSegments > 0
              ? Math.round((task.completedSegments / task.totalSegments) * 100)
              : 0;

            return (
              <Card
                key={task.id}
                className={`transition-colors ${task.status === "completed" || task.status === "glossary_review" ? "cursor-pointer hover:bg-muted/30" : ""}`}
                onClick={() => openTask(task)}
              >
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        {isTranslating ? (
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        ) : (
                          <FileText className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{task.sourceFileName}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{langLabels[task.targetLanguage] || task.targetLanguage}</span>
                          <span>·</span>
                          <span>{task.subtitles.length} 条字幕</span>
                          <span>·</span>
                          <span>{task.createdAt.toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={statusVariants[task.status] || "secondary"}>
                        {isTranslating
                          ? `翻译中 ${task.completedSegments}/${task.totalSegments}`
                          : statusLabels[task.status] || task.status}
                      </Badge>
                      {(task.status === "completed" || task.status === "glossary_review") && (
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  {isTranslating && (
                    <Progress value={progressPercent} className="mt-3" />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
