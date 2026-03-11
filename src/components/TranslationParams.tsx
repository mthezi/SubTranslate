import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export interface TranslationConfig {
  language: string;
  region: string;
  translationModel: string;
  glossaryModel: string;
}

interface Props {
  config: TranslationConfig;
  onChange: (config: TranslationConfig) => void;
}

export default function TranslationParams({ config, onChange }: Props) {
  const update = (key: keyof TranslationConfig, value: string) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="mb-4 font-display text-lg font-semibold text-card-foreground">翻译参数</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            目标语言 <span className="text-destructive">*</span>
          </label>
          <Select value={config.language} onValueChange={(v) => update("language", v)}>
            <SelectTrigger>
              <SelectValue placeholder="选择目标语言" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="zh-CN">简体中文</SelectItem>
              <SelectItem value="zh-TW">繁體中文</SelectItem>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="ja">日本語</SelectItem>
              <SelectItem value="ko">한국어</SelectItem>
              <SelectItem value="es">Español</SelectItem>
              <SelectItem value="fr">Français</SelectItem>
              <SelectItem value="de">Deutsch</SelectItem>
              <SelectItem value="pt">Português</SelectItem>
              <SelectItem value="ru">Русский</SelectItem>
              <SelectItem value="ar">العربية</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            地区 <span className="text-muted-foreground text-xs">（选填）</span>
          </label>
          <Input
            placeholder="如：东北、台湾、关西等"
            value={config.region}
            onChange={(e) => update("region", e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">翻译模型</label>
          <Select value={config.translationModel} onValueChange={(v) => update("translationModel", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gpt-5">GPT-5</SelectItem>
              <SelectItem value="gemini-2.5-pro">Gemini 2.5 Pro</SelectItem>
              <SelectItem value="claude-4">Claude 4</SelectItem>
              <SelectItem value="deepseek-v3">DeepSeek V3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">术语表生成模型</label>
          <Select value={config.glossaryModel} onValueChange={(v) => update("glossaryModel", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gpt-5">GPT-5</SelectItem>
              <SelectItem value="gemini-2.5-pro">Gemini 2.5 Pro</SelectItem>
              <SelectItem value="claude-4">Claude 4</SelectItem>
              <SelectItem value="deepseek-v3">DeepSeek V3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
