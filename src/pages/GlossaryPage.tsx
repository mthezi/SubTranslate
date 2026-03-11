import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function GlossaryPage() {
  const navigate = useNavigate();
  const { currentTask, updateCurrentTask, startBackgroundTranslation } = useApp();

  if (!currentTask) {
    return (
      <div className="py-20 text-center">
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
    // Start background translation and navigate back to home
    startBackgroundTranslation(currentTask);
    setCurrentTaskNull();
    toast.success("翻译任务已开始，可在历史记录中查看进度");
    navigate("/");
  };

  // Clear current task helper
  const setCurrentTaskNull = () => {
    // We don't clear currentTask here — startBackgroundTranslation saved it to history
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">术语表确认</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            请检查并编辑术语翻译，确认后将在后台继续翻译，您可以继续创建新任务
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={downloadCSV} className="gap-2">
          <Download className="h-4 w-4" /> 下载术语表
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-[45%]">原文术语</TableHead>
                <TableHead className="w-[55%]">译文（可编辑）</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {glossary.map((entry, i) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium font-mono text-sm">{entry.sourceTerm}</TableCell>
                  <TableCell>
                    <Input
                      value={entry.translatedTerm}
                      onChange={(e) => updateTerm(i, e.target.value)}
                      className="h-8 border-transparent bg-transparent px-2 hover:border-input focus-visible:border-input"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleConfirm} size="lg" className="gap-2">
          确认术语表，开始翻译 <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
