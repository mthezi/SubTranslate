import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

export interface GlossaryEntry {
  source: string;
  translation: string;
  context: string;
}

interface Props {
  entries: GlossaryEntry[];
  onChange: (entries: GlossaryEntry[]) => void;
}

export default function GlossaryTable({ entries, onChange }: Props) {
  const updateTranslation = (index: number, value: string) => {
    const updated = entries.map((e, i) => (i === index ? { ...e, translation: value } : e));
    onChange(updated);
  };

  const downloadCSV = () => {
    const header = "原文,译文,上下文\n";
    const rows = entries.map((e) => `"${e.source}","${e.translation}","${e.context}"`).join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "glossary.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-card-foreground">术语表</h2>
        <Button variant="outline" size="sm" onClick={downloadCSV} className="gap-2">
          <Download className="h-4 w-4" /> 下载术语表
        </Button>
      </div>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[30%]">原文</TableHead>
              <TableHead className="w-[30%]">译文</TableHead>
              <TableHead>上下文</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.map((entry, i) => (
              <TableRow key={i}>
                <TableCell className="font-medium">{entry.source}</TableCell>
                <TableCell>
                  <Input
                    value={entry.translation}
                    onChange={(e) => updateTranslation(i, e.target.value)}
                    className="h-8 border-transparent bg-transparent px-1 hover:border-input focus-visible:border-input"
                  />
                </TableCell>
                <TableCell className="text-muted-foreground">{entry.context}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
