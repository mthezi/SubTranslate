import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export interface SubtitleLine {
  index: number;
  time: string;
  text: string;
  translation: string;
}

interface Props {
  lines: SubtitleLine[];
  onChange: (lines: SubtitleLine[]) => void;
}

export default function TranslationView({ lines, onChange }: Props) {
  const updateTranslation = (index: number, value: string) => {
    const updated = lines.map((l, i) => (i === index ? { ...l, translation: value } : l));
    onChange(updated);
  };

  const downloadSRT = () => {
    const content = lines
      .map(
        (l) =>
          `${l.index}\n${l.time}\n${l.translation}\n`
      )
      .join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "translated_subtitles.srt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadBilingual = () => {
    const content = lines
      .map(
        (l) =>
          `${l.index}\n${l.time}\n${l.text}\n${l.translation}\n`
      )
      .join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bilingual_subtitles.srt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-card-foreground">翻译结果</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={downloadSRT} className="gap-2">
            <Download className="h-4 w-4" /> 译文字幕
          </Button>
          <Button variant="outline" size="sm" onClick={downloadBilingual} className="gap-2">
            <Download className="h-4 w-4" /> 双语字幕
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[60px]">#</TableHead>
              <TableHead className="w-[160px]">时间轴</TableHead>
              <TableHead>原文</TableHead>
              <TableHead>译文</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line, i) => (
              <TableRow key={line.index}>
                <TableCell className="font-mono text-xs text-muted-foreground">{line.index}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{line.time.replace(' --> ', '\n→ ').split('\n').map((t, j) => <span key={j} className="block">{t}</span>)}</TableCell>
                <TableCell className="text-sm">{line.text}</TableCell>
                <TableCell>
                  <Input
                    value={line.translation}
                    onChange={(e) => updateTranslation(i, e.target.value)}
                    className="h-8 border-transparent bg-transparent px-1 hover:border-input focus-visible:border-input"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
