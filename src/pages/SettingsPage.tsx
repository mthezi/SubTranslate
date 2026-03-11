import { useState } from "react";
import { useApp, type ModelProvider } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Eye, EyeOff, Server, Pencil } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { providers, addProvider, removeProvider, updateProvider } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", baseUrl: "", apiKey: "" });
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());

  const resetForm = () => {
    setForm({ name: "", baseUrl: "", apiKey: "" });
    setShowForm(false);
    setEditId(null);
  };

  const handleSave = () => {
    if (!form.name || !form.baseUrl || !form.apiKey) {
      toast.error("请填写所有必填字段");
      return;
    }
    if (editId) {
      updateProvider({ id: editId, ...form, models: [] });
      toast.success("模型供应商已更新");
    } else {
      addProvider({ id: crypto.randomUUID(), ...form, models: [] });
      toast.success("模型供应商已添加");
    }
    resetForm();
  };

  const startEdit = (p: ModelProvider) => {
    setForm({ name: p.name, baseUrl: p.baseUrl, apiKey: p.apiKey });
    setEditId(p.id);
    setShowForm(true);
  };

  const toggleKeyVisibility = (id: string) => {
    setVisibleKeys((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const maskKey = (key: string) => key.slice(0, 6) + "••••••" + key.slice(-4);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">模型配置</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            配置 AI 模型供应商，需兼容 OpenAI API 格式
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" /> 添加供应商
          </Button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{editId ? "编辑供应商" : "添加新供应商"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                供应商名称 <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder='如 "DeepSeek"、"OpenAI"'
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                API 请求地址 <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="https://api.openai.com/v1"
                value={form.baseUrl}
                onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                API Key <span className="text-destructive">*</span>
              </label>
              <Input
                type="password"
                placeholder="sk-..."
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave}>{editId ? "保存修改" : "添加"}</Button>
              <Button variant="outline" onClick={resetForm}>
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provider List */}
      {providers.length === 0 && !showForm ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Server className="mb-3 h-10 w-10 text-muted-foreground/50" />
            <p className="text-sm font-medium text-muted-foreground">尚未配置模型供应商</p>
            <p className="mt-1 text-xs text-muted-foreground">添加供应商后，可在翻译任务中选择模型</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {providers.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium">{p.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{p.baseUrl}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {visibleKeys.has(p.id) ? p.apiKey : maskKey(p.apiKey)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => toggleKeyVisibility(p.id)}
                  >
                    {visibleKeys.has(p.id) ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => startEdit(p)}>
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => {
                      removeProvider(p.id);
                      toast.success("已删除");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Fix: import Settings icon under different name to avoid collision
function Settings(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}
