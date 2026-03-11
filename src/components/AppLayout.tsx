import { Languages, Settings, History, LogOut, Plus } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV_ITEMS = [
  { path: "/", label: "新建任务", icon: Plus },
  { path: "/history", label: "历史记录", icon: History },
  { path: "/settings", label: "模型配置", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Ambient background mesh */}
      <div className="pointer-events-none fixed inset-0 gradient-mesh" />
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-primary/[0.03] blur-[100px] animate-float" />
        <div className="absolute top-1/2 -left-40 h-[400px] w-[400px] rounded-full bg-accent/[0.03] blur-[100px] animate-float" style={{ animationDelay: '3s' }} />
      </div>

      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/70 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-glow-sm transition-all duration-300 group-hover:scale-110 group-hover:shadow-glow">
              <Languages className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">SubTranslate</span>
          </Link>

          <nav className="flex items-center gap-1">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const active = location.pathname === path;
              return (
                <Button
                  key={path}
                  variant={active ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => navigate(path)}
                  className={`gap-1.5 text-sm transition-all duration-200 ${
                    active
                      ? "bg-secondary/80 shadow-sm text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Button>
              );
            })}
            {user && (
              <div className="ml-2 flex items-center gap-2 border-l border-border/40 pl-3">
                <Avatar className="h-7 w-7 ring-2 ring-primary/20">
                  <AvatarFallback className="gradient-primary text-xs font-semibold text-primary-foreground">
                    {user.name[0]}
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={logout}
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
