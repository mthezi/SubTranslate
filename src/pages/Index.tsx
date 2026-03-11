import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Languages, Loader2 } from "lucide-react";
import { toast } from "sonner";
import SourceInput from "@/components/SourceInput";
import TranslationParams, { type TranslationConfig } from "@/components/TranslationParams";
import GlossaryTable, { type GlossaryEntry } from "@/components/GlossaryTable";
import TranslationView, { type SubtitleLine } from "@/components/TranslationView";

const MOCK_GLOSSARY: GlossaryEntry[] = [
  { source: "neural network", translation: "神经网络", context: "机器学习基础概念" },
  { source: "perceptron", translation: "感知机", context: "神经网络的基本单元" },
  { source: "activation function", translation: "激活函数", context: "如 ReLU, sigmoid 等" },
  { source: "backpropagation", translation: "反向传播", context: "训练神经网络的核心算法" },
  { source: "deep learning", translation: "深度学习", context: "多隐藏层的神经网络" },
  { source: "weight", translation: "权重", context: "连接的参数值" },
  { source: "hidden layer", translation: "隐藏层", context: "神经网络中间层" },
  { source: "ReLU", translation: "ReLU (整流线性单元)", context: "常用激活函数" },
  { source: "sigmoid", translation: "Sigmoid (S型函数)", context: "常用激活函数" },
];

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

export default function Index() {
  const [subtitles, setSubtitles] = useState<{ index: number; time: string; text: string }[]>([]);
  const [config, setConfig] = useState<TranslationConfig>({
    language: "zh-CN",
    region: "",
    translationModel: "gpt-5",
    glossaryModel: "gemini-2.5-pro",
  });
  const [glossary, setGlossary] = useState<GlossaryEntry[]>([]);
  const [translatedLines, setTranslatedLines] = useState<SubtitleLine[]>([]);
  const [generatingGlossary, setGeneratingGlossary] = useState(false);
  const [translating, setTranslating] = useState(false);

  const handleGenerateGlossary = useCallback(async () => {
    if (subtitles.length === 0) {
      toast.error("请先上传视频或字幕文件");
      return;
    }
    if (!config.language) {
      toast.error("请选择目标语言");
      return;
    }
    setGeneratingGlossary(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500));
    setGlossary(MOCK_GLOSSARY);
    setGeneratingGlossary(false);
    toast.success("术语表已生成");
  }, [subtitles, config.language]);

  const handleTranslate = useCallback(async () => {
    if (subtitles.length === 0) {
      toast.error("请先上传视频或字幕文件");
      return;
    }
    if (!config.language) {
      toast.error("请选择目标语言");
      return;
    }
    setTranslating(true);
    await new Promise((r) => setTimeout(r, 2000));
    const lines: SubtitleLine[] = subtitles.map((s) => ({
      ...s,
      translation: MOCK_TRANSLATIONS[s.text] || `[翻译] ${s.text}`,
    }));
    setTranslatedLines(lines);
    setTranslating(false);
    toast.success("翻译完成");
  }, [subtitles, config.language]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Languages className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="font-display text-xl font-bold text-foreground">SubTranslate</h1>
          </div>
          <p className="text-sm text-muted-foreground">视频字幕翻译工具</p>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        {/* Source + Params */}
        <div className="grid gap-6 lg:grid-cols-2">
          <SourceInput onSubtitleParsed={setSubtitles} />
          <TranslationParams config={config} onChange={setConfig} />
        </div>

        {/* Subtitle preview badge */}
        {subtitles.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-flex h-6 items-center rounded-full bg-primary/10 px-3 text-xs font-medium text-primary">
              {subtitles.length} 条字幕
            </span>
            已加载，可以开始处理
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleGenerateGlossary}
            disabled={generatingGlossary || subtitles.length === 0}
            variant="outline"
            className="gap-2"
          >
            {generatingGlossary ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {generatingGlossary ? "正在生成术语表…" : "生成术语表"}
          </Button>
          <Button
            onClick={handleTranslate}
            disabled={translating || subtitles.length === 0}
            className="gap-2"
          >
            {translating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
            {translating ? "正在翻译…" : "开始翻译"}
          </Button>
        </div>

        {/* Glossary */}
        {glossary.length > 0 && <GlossaryTable entries={glossary} onChange={setGlossary} />}

        {/* Translation results */}
        {translatedLines.length > 0 && <TranslationView lines={translatedLines} onChange={setTranslatedLines} />}
      </main>
    </div>
  );
}
