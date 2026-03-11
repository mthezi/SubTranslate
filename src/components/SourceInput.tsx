import { useState, useRef } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload, Link, FileText } from "lucide-react";

interface SourceInputProps {
  onSubtitleParsed: (lines: { index: number; time: string; text: string }[]) => void;
}

const MOCK_SUBTITLES = [
  { index: 1, time: "00:00:01,000 --> 00:00:04,000", text: "Welcome to this tutorial on machine learning." },
  { index: 2, time: "00:00:04,500 --> 00:00:08,000", text: "Today we'll cover the basics of neural networks." },
  { index: 3, time: "00:00:08,500 --> 00:00:12,000", text: "First, let's understand what a perceptron is." },
  { index: 4, time: "00:00:12,500 --> 00:00:16,000", text: "A perceptron takes multiple inputs and produces a single output." },
  { index: 5, time: "00:00:16,500 --> 00:00:20,000", text: "Each input is multiplied by a weight." },
  { index: 6, time: "00:00:20,500 --> 00:00:24,000", text: "The weighted sum is then passed through an activation function." },
  { index: 7, time: "00:00:24,500 --> 00:00:28,000", text: "Common activation functions include ReLU and sigmoid." },
  { index: 8, time: "00:00:28,500 --> 00:00:32,000", text: "Multiple perceptrons form a layer in a neural network." },
  { index: 9, time: "00:00:32,500 --> 00:00:36,000", text: "Deep learning uses networks with many hidden layers." },
  { index: 10, time: "00:00:36,500 --> 00:00:40,000", text: "Training involves adjusting weights using backpropagation." },
];

function parseSRT(content: string) {
  const blocks = content.trim().split(/\n\n+/);
  return blocks.map((block) => {
    const lines = block.split("\n");
    const index = parseInt(lines[0], 10);
    const time = lines[1] || "";
    const text = lines.slice(2).join(" ");
    return { index, time, text };
  });
}

export default function SourceInput({ onSubtitleParsed }: SourceInputProps) {
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<string | null>(null);
  const [subtitleFile, setSubtitleFile] = useState<string | null>(null);
  const videoRef = useRef<HTMLInputElement>(null);
  const subtitleRef = useRef<HTMLInputElement>(null);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoFile(file.name);
      // In prototype, load mock subtitles
      onSubtitleParsed(MOCK_SUBTITLES);
    }
  };

  const handleUrlSubmit = () => {
    if (videoUrl.trim()) {
      onSubtitleParsed(MOCK_SUBTITLES);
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
          if (parsed.length > 0 && parsed[0].text) {
            onSubtitleParsed(parsed);
          } else {
            onSubtitleParsed(MOCK_SUBTITLES);
          }
        } catch {
          onSubtitleParsed(MOCK_SUBTITLES);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="mb-4 font-display text-lg font-semibold text-card-foreground">素材来源</h2>
      <Tabs defaultValue="upload" className="w-full">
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
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/40 px-6 py-10 transition-colors hover:border-primary/50 hover:bg-muted/70"
            onClick={() => videoRef.current?.click()}
          >
            <Upload className="mb-3 h-8 w-8 text-muted-foreground" />
            {videoFile ? (
              <p className="text-sm font-medium text-foreground">{videoFile}</p>
            ) : (
              <>
                <p className="text-sm font-medium text-foreground">点击上传视频文件</p>
                <p className="mt-1 text-xs text-muted-foreground">支持 MP4, MKV, AVI 等格式</p>
              </>
            )}
          </div>
          <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} />
        </TabsContent>

        <TabsContent value="url" className="mt-4">
          <div className="flex gap-3">
            <Input
              placeholder="粘贴视频链接，如 YouTube、Bilibili 等"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleUrlSubmit}>解析</Button>
          </div>
        </TabsContent>

        <TabsContent value="subtitle" className="mt-4">
          <div
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/40 px-6 py-10 transition-colors hover:border-primary/50 hover:bg-muted/70"
            onClick={() => subtitleRef.current?.click()}
          >
            <FileText className="mb-3 h-8 w-8 text-muted-foreground" />
            {subtitleFile ? (
              <p className="text-sm font-medium text-foreground">{subtitleFile}</p>
            ) : (
              <>
                <p className="text-sm font-medium text-foreground">点击上传字幕文件</p>
                <p className="mt-1 text-xs text-muted-foreground">支持 SRT, VTT, ASS 等格式</p>
              </>
            )}
          </div>
          <input ref={subtitleRef} type="file" accept=".srt,.vtt,.ass,.ssa" className="hidden" onChange={handleSubtitleUpload} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
