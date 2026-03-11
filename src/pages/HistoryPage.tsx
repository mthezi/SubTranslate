import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Clock, ArrowRight, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function HistoryPage() {
  const { taskHistory, setCurrentTask } = useApp();
  const navigate = useNavigate();

  const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: typeof CheckCircle2 }> = {
    completed: { label: "已完成", variant: "default", icon: CheckCircle2 },
    translating: { label: "翻译中", variant: "secondary", icon: Loader2 },
    glossary_review: { label: "术语确认中", variant: "outline", icon: Clock },
    failed: { label: "失败", variant: "destructive", icon: AlertCircle },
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
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">历史记录</h1>
        <p className="mt-2 text-sm text-muted-foreground">查看和管理历史翻译任务</p>
      </div>

      {taskHistory.length === 0 ? (
        <Card className="glass border-dashed border-border/40">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/60">
              <Clock className="h-8 w-8 text-muted-foreground/30" />
            </div>
            <p className="text-base font-medium text-muted-foreground">暂无翻译记录</p>
            <p className="mt-1.5 text-sm text-muted-foreground/60">完成翻译任务后将自动保存到这里</p>
            <Button variant="outline" className="mt-5 gap-2 border-border/60" onClick={() => navigate("/")}>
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
            const config = statusConfig[task.status] || statusConfig.translating;
            const StatusIcon = config.icon;

            return (
              <Card
                key={task.id}
                className={`glass transition-all duration-200 ${
                  task.status === "completed" || task.status === "glossary_review"
                    ? "cursor-pointer hover:border-primary/20 hover:shadow-md"
                    : ""
                } ${isTranslating ? "border-primary/10" : ""}`}
                onClick={() => openTask(task)}
              >
                <CardContent className="py-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                        task.status === "completed"
                          ? "bg-success/10"
                          : isTranslating
                          ? "bg-primary/10"
                          : "bg-secondary/60"
                      }`}>
                        {isTranslating ? (
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        ) : task.status === "completed" ? (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        ) : (
                          <FileText className="h-5 w-5 text-muted-foreground/60" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{task.sourceFileName}</p>
                        <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline" className="h-5 text-[10px] font-normal border-border/40">
                            {langLabels[task.targetLanguage] || task.targetLanguage}
                          </Badge>
                          <span>{task.subtitles.length} 条字幕</span>
                          <span className="text-border/60">·</span>
                          <span>{task.createdAt.toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={config.variant} className={`gap-1.5 ${isTranslating ? "animate-pulse-soft" : ""}`}>
                        {isTranslating && <StatusIcon className="h-3 w-3 animate-spin" />}
                        {isTranslating
                          ? `${task.completedSegments}/${task.totalSegments}`
                          : config.label}
                      </Badge>
                      {(task.status === "completed" || task.status === "glossary_review") && (
                        <ArrowRight className="h-4 w-4 text-muted-foreground/40" />
                      )}
                    </div>
                  </div>
                  {isTranslating && (
                    <div className="mt-4 ml-[60px]">
                      <Progress value={progressPercent} className="h-1" />
                    </div>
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
