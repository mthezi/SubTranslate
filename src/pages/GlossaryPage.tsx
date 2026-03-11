import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, ArrowRight, BookOpen } from "lucide-react";
import { toast } from "sonner";

export default function GlossaryPage() {
  const navigate = useNavigate();
  const { currentTask, updateCurrentTask, startBackgroundTranslation } = useApp();

  if (!currentTask) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <p className="text-muted-foreground">没有进行中的任务</p>
        <Button variant="link" onClick={() => navigate("/")}>返回首页</Button>
      </div>
    );
  }

  const { glossary } = currentTask;

  const updateTerm = (index: number, value: string) => {
    const updated = glossary.map((g, i) =>
      i === index ? { ...g, translatedTerm: value } : g
    );
    updateCurrentTask({ glossary: updated });
  };

  const downloadCSV = () => {
    const header = "原文术语,译文\n";
    const rows = glossary.map((g) => `"${g.sourceTerm}","${g.translatedTerm}"`).join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "glossary.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirm = () => {
    startBackgroundTranslation(currentTask);
    toast.success("翻译任务已开始，可在历史记录中查看进度");
    navigate("/");
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/10">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight">术语表确认</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            请检查并编辑术语翻译，确认后将在后台继续翻译，您可以继续创建新任务
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={downloadCSV} className="gap-2 shrink-0 border-border/60">
          <Download className="h-4 w-4" /> 下载术语表
        </Button>
      </div>

      <Card className="glass overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/40 hover:bg-secondary/40 border-border/40">
                <TableHead className="w-[45%] font-semibold text-foreground/70">原文术语</TableHead>
                <TableHead className="w-[55%] font-semibold text-foreground/70">译文（可编辑）</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {glossary.map((entry, i) => (
                <TableRow key={entry.id} className="group border-border/30 hover:bg-secondary/20 transition-colors">
                  <TableCell className="font-medium font-mono text-sm text-foreground/80">{entry.sourceTerm}</TableCell>
                  <TableCell>
                    <Input
                      value={entry.translatedTerm}
                      onChange={(e) => updateTerm(i, e.target.value)}
                      className="h-9 border-transparent bg-transparent px-2 transition-colors hover:border-border/60 focus-visible:border-primary/50 focus-visible:bg-card"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleConfirm} size="lg" className="gap-2.5 h-12 px-8 text-base gradient-primary hover:opacity-90 transition-all duration-200 border-0 shadow-glow">
          确认术语表，开始翻译 <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
