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
  const { currentTask, updateCurrentTask } = useApp();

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

  const handleConfirm = async () => {
    updateCurrentTask({ status: "translating" });

    // Simulate translation progress
    const MOCK_TRANSLATIONS: Record<string, string> = {
      "Welcome to this tutorial on machine learning.": "欢迎来到这个机器学习教程。",
      "Today we'll cover the basics of neural networks.": "今天我们将介绍神经网络的基础知识。",
      "First, let's understand what a perceptron is.": "首先，让我们了解什么是感知机。",
      "A perceptron takes multiple inputs and produces a single output.": "感知机接收多个输入并产生一个输出。",
      "Each input is multiplied by a weight.": "每个输入都会乘以一个权重。",
      "The weighted sum is then passed through an activation function.": "加权总和随后通过激活函数进行处理。",
      "Common activation functions include ReLU and sigmoid.": "常见的激活函数包括 ReLU 和 Sigmoid。",
      "Multiple perceptrons form a layer in a neural network.": "多个感知机构成神经网络中的一层。",
      "Deep learning uses networks with many hidden layers.": "深度学习使用具有多个隐藏层的网络。",
      "Training involves adjusting weights using backpropagation.": "训练过程涉及使用反向传播来调整权重。",
    };

    // Simulate segment-by-segment translation
    const total = currentTask.totalSegments;
    for (let i = 1; i <= total; i++) {
      updateCurrentTask({ completedSegments: i });
      toast.info(`正在翻译第 ${i}/${total} 段...`);
      await new Promise((r) => setTimeout(r, 600));
    }

    const translated = currentTask.subtitles.map((s) => ({
      ...s,
      translatedText: MOCK_TRANSLATIONS[s.sourceText] || `[翻译] ${s.sourceText}`,
    }));

    updateCurrentTask({
      status: "completed",
      subtitles: translated,
      completedSegments: total,
    });

    toast.success("翻译完成！");
    navigate(`/task/${currentTask.id}/result`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">术语表确认</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            请检查并编辑术语翻译，确认后将继续翻译流程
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
          确认术语表，继续翻译 <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
