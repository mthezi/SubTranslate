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
      {/* Decorative gradient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-1/2 -left-48 h-80 w-80 rounded-full bg-accent/5 blur-3xl" />
      </div>

      <header className="sticky top-0 z-20 border-b border-border/60 bg-card/60 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-glow transition-transform group-hover:scale-105">
              <Languages className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">SubTranslate</span>
          </Link>

          <nav className="flex items-center gap-0.5">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
              const active = location.pathname === path;
              return (
                <Button
                  key={path}
                  variant={active ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => navigate(path)}
                  className={`gap-1.5 text-sm transition-all ${active ? "shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Button>
              );
            })}
            {user && (
              <div className="ml-2 flex items-center gap-2 border-l border-border/60 pl-3">
                <Avatar className="h-7 w-7 ring-2 ring-primary/10">
                  <AvatarFallback className="gradient-primary text-xs font-semibold text-primary-foreground">
                    {user.name[0]}
                  </AvatarFallback>
                </Avatar>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={logout}>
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
