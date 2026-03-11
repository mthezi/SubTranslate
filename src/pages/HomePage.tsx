import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useApp, type TranslationTask, type InputType } from "@/context/AppContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Upload, Link, FileText, Play, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const LANGUAGES = [
  { value: "zh-CN", label: "简体中文" },
  { value: "zh-TW", label: "繁體中文" },
  { value: "en", label: "English" },
  { value: "ja", label: "日本語" },
  { value: "ko", label: "한국어" },
  { value: "es", label: "Español" },
  { value: "fr", label: "Français" },
  { value: "de", label: "Deutsch" },
];

const STATUS_LABELS: Record<string, string> = {
  downloading: "正在下载视频...",
  extracting: "正在提取字幕...",
  segmenting: "正在分析字幕结构...",
  generating_glossary: "正在生成术语表...",
  translating: "正在翻译...",
};

const MOCK_SUBTITLES = [
  { startTime: "00:00:01,000", endTime: "00:00:04,000", sourceText: "Welcome to this tutorial on machine learning." },
  { startTime: "00:00:04,500", endTime: "00:00:08,000", sourceText: "Today we'll cover the basics of neural networks." },
  { startTime: "00:00:08,500", endTime: "00:00:12,000", sourceText: "First, let's understand what a perceptron is." },
  { startTime: "00:00:12,500", endTime: "00:00:16,000", sourceText: "A perceptron takes multiple inputs and produces a single output." },
  { startTime: "00:00:16,500", endTime: "00:00:20,000", sourceText: "Each input is multiplied by a weight." },
  { startTime: "00:00:20,500", endTime: "00:00:24,000", sourceText: "The weighted sum is then passed through an activation function." },
  { startTime: "00:00:24,500", endTime: "00:00:28,000", sourceText: "Common activation functions include ReLU and sigmoid." },
  { startTime: "00:00:28,500", endTime: "00:00:32,000", sourceText: "Multiple perceptrons form a layer in a neural network." },
  { startTime: "00:00:32,500", endTime: "00:00:36,000", sourceText: "Deep learning uses networks with many hidden layers." },
  { startTime: "00:00:36,500", endTime: "00:00:40,000", sourceText: "Training involves adjusting weights using backpropagation." },
];

const MOCK_GLOSSARY = [
  { sourceTerm: "neural network", translatedTerm: "神经网络" },
  { sourceTerm: "perceptron", translatedTerm: "感知机" },
  { sourceTerm: "activation function", translatedTerm: "激活函数" },
  { sourceTerm: "backpropagation", translatedTerm: "反向传播" },
  { sourceTerm: "deep learning", translatedTerm: "深度学习" },
  { sourceTerm: "weight", translatedTerm: "权重" },
  { sourceTerm: "hidden layer", translatedTerm: "隐藏层" },
  { sourceTerm: "ReLU", translatedTerm: "ReLU（整流线性单元）" },
  { sourceTerm: "sigmoid", translatedTerm: "Sigmoid（S型函数）" },
];

function parseSRT(content: string) {
  const blocks = content.trim().split(/\n\n+/);
  return blocks.map((block) => {
    const lines = block.split("\n");
    const timeLine = lines[1] || "";
    const [startTime = "", endTime = ""] = timeLine.split(" --> ");
    const sourceText = lines.slice(2).join(" ");
    return { startTime: startTime.trim(), endTime: endTime.trim(), sourceText };
  }).filter((s) => s.sourceText);
}

export default function HomePage() {
  const navigate = useNavigate();
  const { providers, setCurrentTask } = useApp();

  const [inputType, setInputType] = useState<InputType>("subtitle_only");
  const [videoFile, setVideoFile] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [subtitleFile, setSubtitleFile] = useState<string | null>(null);
  const [parsedSubs, setParsedSubs] = useState<typeof MOCK_SUBTITLES>([]);
  const [targetLanguage, setTargetLanguage] = useState("");
  const [targetRegion, setTargetRegion] = useState("");
  const [translationModel, setTranslationModel] = useState("");
  const [glossaryModel, setGlossaryModel] = useState("");
  const [processing, setProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState("");
  const [progress, setProgress] = useState(0);

  const videoRef = useRef<HTMLInputElement>(null);
  const subtitleRef = useRef<HTMLInputElement>(null);

  // Build model options from providers
  const modelOptions = providers.length > 0
    ? providers.map((p) => ({ value: p.id, label: p.name }))
    : [
        { value: "builtin-gpt5", label: "GPT-5 (内置)" },
        { value: "builtin-gemini", label: "Gemini 2.5 Pro (内置)" },
        { value: "builtin-claude", label: "Claude 4 (内置)" },
        { value: "builtin-deepseek", label: "DeepSeek V3 (内置)" },
      ];

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file.name);
      setParsedSubs(MOCK_SUBTITLES);
    }
  };

  const handleSubtitleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSubtitleFile(file.name);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result as string;
        try {
          const parsed = parseSRT(content);
          setParsedSubs(parsed.length > 0 ? parsed : MOCK_SUBTITLES);
        } catch {
          setParsedSubs(MOCK_SUBTITLES);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleUrlParse = () => {
    if (videoUrl.trim()) {
      setParsedSubs(MOCK_SUBTITLES);
      toast.success("视频链接已解析");
    }
  };

  const canStart = targetLanguage && (translationModel || modelOptions.length > 0) && (glossaryModel || modelOptions.length > 0) &&
    ((inputType === "subtitle_only" && subtitleFile) ||
     (inputType === "video_upload" && videoFile) ||
     (inputType === "video_url" && videoUrl));

  const handleStart = async () => {
    if (!targetLanguage) { toast.error("请选择目标语言"); return; }

    const subs = parsedSubs.length > 0 ? parsedSubs : MOCK_SUBTITLES;

    setProcessing(true);

    // Simulate processing stages
    const stages: Array<[string, number]> = [];
    if (inputType === "video_url") stages.push(["downloading", 15]);
    if (inputType !== "subtitle_only") stages.push(["extracting", 35]);
    stages.push(["segmenting", 55]);
    stages.push(["generating_glossary", 85]);

    for (const [stage, target] of stages) {
      setProcessingStage(stage);
      setProgress(target - 20);
      await new Promise((r) => setTimeout(r, 800));
      setProgress(target);
      await new Promise((r) => setTimeout(r, 400));
    }

    setProgress(100);

    // Create the task and navigate to glossary
    const task: TranslationTask = {
      id: crypto.randomUUID(),
      status: "glossary_review",
      inputType,
      sourceFileName: subtitleFile || videoFile || videoUrl,
      videoUrl: inputType === "video_url" ? videoUrl : undefined,
      targetLanguage,
      targetRegion: targetRegion || undefined,
      translationModelId: translationModel || modelOptions[0]?.value || "",
      glossaryModelId: glossaryModel || modelOptions[0]?.value || "",
      totalSegments: 5,
      completedSegments: 0,
      glossary: MOCK_GLOSSARY.map((g) => ({ id: crypto.randomUUID(), ...g })),
      subtitles: subs.map((s, i) => ({
        id: crypto.randomUUID(),
        index: i + 1,
        ...s,
        translatedText: "",
      })),
      createdAt: new Date(),
    };

    setCurrentTask(task);
    setProcessing(false);
    navigate(`/task/${task.id}/glossary`);
  };

  const inputTabValue = inputType === "video_upload" ? "upload" : inputType === "video_url" ? "url" : "subtitle";

  const handleTabChange = (v: string) => {
    const map: Record<string, InputType> = { upload: "video_upload", url: "video_url", subtitle: "subtitle_only" };
    setInputType(map[v] || "subtitle_only");
    // Reset file state on tab change
    setVideoFile(null);
    setSubtitleFile(null);
    setVideoUrl("");
    setParsedSubs([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">新建翻译任务</h1>
        <p className="mt-1 text-sm text-muted-foreground">上传素材，配置参数，开始翻译</p>
      </div>

      {/* Processing overlay */}
      {processing && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="py-8 text-center">
            <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-primary" />
            <p className="font-medium">{STATUS_LABELS[processingStage] || "处理中..."}</p>
            <Progress value={progress} className="mx-auto mt-4 max-w-md" />
          </CardContent>
        </Card>
      )}

      {!processing && (
        <>
          {/* Source input */}
          <Card>
            <CardContent className="pt-6">
              <h2 className="mb-4 font-display text-base font-semibold">素材来源</h2>
              <Tabs value={inputTabValue} onValueChange={handleTabChange}>
                <TabsList className="w-full">
                  <TabsTrigger value="upload" className="flex-1 gap-2">
                    <Upload className="h-4 w-4" /> 上传视频
                  </TabsTrigger>
                  <TabsTrigger value="url" className="flex-1 gap-2">
                    <Link className="h-4 w-4" /> 粘贴链接
                  </TabsTrigger>
                  <TabsTrigger value="subtitle" className="flex-1 gap-2">
                    <FileText className="h-4 w-4" /> 上传字幕
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="upload" className="mt-4">
                  <div
                    className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 px-6 py-10 transition-colors hover:border-primary/40 hover:bg-muted/50"
                    onClick={() => videoRef.current?.click()}
                  >
                    <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
                    {videoFile ? (
                      <p className="text-sm font-medium">{videoFile}</p>
                    ) : (
                      <>
                        <p className="text-sm font-medium">点击上传视频文件</p>
                        <p className="mt-1 text-xs text-muted-foreground">支持 MP4, MKV, AVI, MOV</p>
                      </>
                    )}
                  </div>
                  <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
                </TabsContent>
                <TabsContent value="url" className="mt-4">
                  <div className="flex gap-3">
                    <Input
                      placeholder="粘贴 YouTube / Bilibili 视频链接"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="flex-1"
                    />
                    <Button variant="outline" onClick={handleUrlParse}>解析</Button>
                  </div>
                </TabsContent>
                <TabsContent value="subtitle" className="mt-4">
                  <div
                    className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 px-6 py-10 transition-colors hover:border-primary/40 hover:bg-muted/50"
                    onClick={() => subtitleRef.current?.click()}
                  >
                    <FileText className="mb-3 h-8 w-8 text-muted-foreground" />
                    {subtitleFile ? (
                      <p className="text-sm font-medium">{subtitleFile}</p>
                    ) : (
                      <>
                        <p className="text-sm font-medium">点击上传字幕文件</p>
                        <p className="mt-1 text-xs text-muted-foreground">支持 .srt, .vtt, .txt</p>
                      </>
                    )}
                  </div>
                  <input ref={subtitleRef} type="file" accept=".srt,.vtt,.txt" className="hidden" onChange={handleSubtitleUpload} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Parameters */}
          <Card>
            <CardContent className="pt-6">
              <h2 className="mb-4 font-display text-base font-semibold">翻译参数</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    目标语言 <span className="text-destructive">*</span>
                  </label>
                  <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                    <SelectTrigger><SelectValue placeholder="选择目标语言" /></SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((l) => (
                        <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    目标地区 <span className="text-xs text-muted-foreground">（选填）</span>
                  </label>
                  <Input
                    placeholder="如：台湾、东北、关西等"
                    value={targetRegion}
                    onChange={(e) => setTargetRegion(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    翻译模型 <span className="text-destructive">*</span>
                  </label>
                  <Select value={translationModel} onValueChange={setTranslationModel}>
                    <SelectTrigger><SelectValue placeholder="选择模型" /></SelectTrigger>
                    <SelectContent>
                      {modelOptions.map((m) => (
                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    术语表生成模型 <span className="text-destructive">*</span>
                  </label>
                  <Select value={glossaryModel} onValueChange={setGlossaryModel}>
                    <SelectTrigger><SelectValue placeholder="选择模型" /></SelectTrigger>
                    <SelectContent>
                      {modelOptions.map((m) => (
                        <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {providers.length === 0 && (
                <div className="mt-4 flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                  <AlertCircle className="h-3.5 w-3.5" />
                  当前使用内置模型，可在「模型配置」中添加自有供应商
                </div>
              )}
            </CardContent>
          </Card>

          {/* Parsed subtitle info */}
          {parsedSubs.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex h-6 items-center rounded-full bg-primary/10 px-3 text-xs font-medium text-primary">
                {parsedSubs.length} 条字幕
              </span>
              已解析，准备就绪
            </div>
          )}

          {/* Start button */}
          <Button
            size="lg"
            onClick={handleStart}
            disabled={!canStart}
            className="gap-2"
          >
            <Play className="h-4 w-4" /> 开始翻译
          </Button>
        </>
      )}
    </div>
  );
}
