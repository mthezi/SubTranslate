import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Languages, Sparkles } from "lucide-react";

export default function LoginPage() {
  const { login } = useApp();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background">
      {/* Ambient blobs */}
      <div className="absolute inset-0 gradient-mesh" />
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 h-80 w-80 rounded-full bg-primary/[0.06] blur-[100px] animate-float" />
        <div className="absolute bottom-1/3 right-1/4 h-72 w-72 rounded-full bg-accent/[0.06] blur-[100px] animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-primary/[0.03] blur-[120px]" />
      </div>

      <div className="relative w-full max-w-sm space-y-8 text-center animate-slide-up">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl gradient-primary blur-xl opacity-40 scale-110" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl gradient-primary shadow-glow">
              <Languages className="h-10 w-10 text-primary-foreground" />
            </div>
          </div>
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tight">
              SubTranslate
            </h1>
            <p className="mt-3 flex items-center justify-center gap-2 text-muted-foreground">
              <Sparkles className="h-4 w-4 text-primary animate-pulse-soft" />
              AI 驱动的视频字幕翻译工具
            </p>
          </div>
        </div>

        <div className="glass-strong rounded-2xl p-8">
          <p className="mb-6 text-sm text-muted-foreground">登录以开始使用</p>
          <Button
            onClick={login}
            className="w-full gap-2.5 h-12 text-base gradient-primary hover:opacity-90 transition-all duration-200 border-0 shadow-glow hover:shadow-glow"
            size="lg"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            使用 Google 登录
          </Button>
        </div>

        <p className="text-xs text-muted-foreground/60">
          登录后可保存模型配置和翻译历史
        </p>
      </div>
    </div>
  );
}
