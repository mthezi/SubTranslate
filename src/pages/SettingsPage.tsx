import { useState } from "react";
import { useApp, type ModelProvider } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Server, Pencil, Globe, CheckCircle, XCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { providersApi, ApiError } from "@/services/api";

export default function SettingsPage() {
  const { providers, addProvider, removeProvider, updateProvider } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", baseUrl: "", apiKey: "" });
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<Record<string, boolean | null>>({});
  const [showApiKey, setShowApiKey] = useState(false);

  const resetForm = () => {
    setForm({ name: "", baseUrl: "", apiKey: "" });
    setShowForm(false);
    setEditId(null);
    setShowApiKey(false);
  };

  const handleSave = async () => {
    if (!form.name || !form.baseUrl) {
      toast.error("请填写供应商名称和请求地址");
      return;
    }
    if (!editId && !form.apiKey) {
      toast.error("请填写 API Key");
      return;
    }

    setSaving(true);
    try {
      if (editId) {
        await updateProvider({ id: editId, ...form, models: [] });
        toast.success("模型供应商已更新");
      } else {
        const newId = crypto.randomUUID();
        await addProvider({ id: newId, ...form, models: [] });
        toast.success("模型供应商已添加，可点击「验证」检查连接");
      }
      resetForm();
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "保存失败，请确认后端服务已启动";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: ModelProvider) => {
    setForm({ name: p.name, baseUrl: p.baseUrl, apiKey: "" });
    setEditId(p.id);
    setShowForm(true);
    setShowApiKey(false);
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await removeProvider(id);
      toast.success(`已删除「${name}」`);
    } catch {
      // error already toasted inside context
    }
  };

  const handleValidate = async (id: string) => {
    setValidating(id);
    try {
      const result = await providersApi.validate(id);
      setValidationResult((prev) => ({ ...prev, [id]: result.valid }));
      if (result.valid) {
        toast.success("验证通过，API Key 有效");
      } else {
        toast.error(result.message || "验证失败，请检查 API Key 和地址");
      }
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "无法连接到后端，请确认后端服务已启动";
      toast.error(msg);
      setValidationResult((prev) => ({ ...prev, [id]: false }));
    } finally {
      setValidating(null);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">模型配置</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            配置 AI 模型供应商，需兼容 OpenAI API 格式
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)} className="gap-2 gradient-primary hover:opacity-90 transition-all duration-200 border-0 shadow-glow-sm">
            <Plus className="h-4 w-4" /> 添加供应商
          </Button>
        )}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <Card className="glass-strong border-primary/15 animate-slide-up overflow-hidden">
          <div className="absolute inset-0 gradient-subtle" />
          <CardHeader className="relative">
            <CardTitle className="text-lg">{editId ? "编辑供应商" : "添加新供应商"}</CardTitle>
          </CardHeader>
          <CardContent className="relative space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground/80">
                供应商名称 <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder='如 "DeepSeek"、"OpenAI"'
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 bg-secondary/30 border-border/60"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground/80">
                API 请求地址 <span className="text-destructive">*</span>
              </label>
              <Input
                placeholder="https://api.openai.com/v1"
                value={form.baseUrl}
                onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
                className="h-11 bg-secondary/30 border-border/60"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground/80">
                API Key {!editId && <span className="text-destructive">*</span>}
              </label>
              <div className="relative">
                <Input
                  type={showApiKey ? "text" : "password"}
                  placeholder={editId ? "不填则保持不变" : "sk-..."}
                  value={form.apiKey}
                  onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
                  className="h-11 bg-secondary/30 border-border/60 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showApiKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {editId && (
                <p className="mt-1 text-xs text-muted-foreground/60">
                  留空则不修改现有 API Key
                </p>
              )}
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="gradient-primary hover:opacity-90 transition-all duration-200 border-0"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editId ? "保存修改" : "添加"}
              </Button>
              <Button variant="outline" onClick={resetForm} className="border-border/60">
                取消
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provider List */}
      {providers.length === 0 && !showForm ? (
        <Card className="glass border-dashed border-border/40">
          <CardContent className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/60">
              <Server className="h-8 w-8 text-muted-foreground/30" />
            </div>
            <p className="text-base font-medium text-muted-foreground">尚未配置模型供应商</p>
            <p className="mt-1.5 text-sm text-muted-foreground/60">添加供应商后，可在翻译任务中选择模型</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {providers.map((p) => (
            <Card key={p.id} className="glass transition-all duration-200 hover:border-primary/20 hover:shadow-md group">
              <CardContent className="flex items-center justify-between py-5">
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 border border-primary/10 shrink-0 transition-colors group-hover:bg-primary/15">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{p.name}</p>
                      {validationResult[p.id] === true && (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                      {validationResult[p.id] === false && (
                        <XCircle className="h-4 w-4 text-destructive" />
                      )}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">{p.baseUrl}</p>
                    <p className="font-mono text-xs text-muted-foreground/50">••••••</p>
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 px-2.5 text-muted-foreground hover:text-foreground transition-colors text-xs"
                    onClick={() => handleValidate(p.id)}
                    disabled={validating === p.id}
                  >
                    {validating === p.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "验证"
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => startEdit(p)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-destructive transition-colors"
                    onClick={() => handleDelete(p.id, p.name)}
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
