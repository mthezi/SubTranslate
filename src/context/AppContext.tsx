import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

// ===== Data Types =====

export interface ModelProvider {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  models: string[];
}

export type TaskStatus =
  | "pending"
  | "downloading"
  | "extracting"
  | "segmenting"
  | "generating_glossary"
  | "glossary_review"
  | "translating"
  | "completed"
  | "failed";

export type InputType = "subtitle_only" | "video_upload" | "video_url";

export interface GlossaryEntry {
  id: string;
  sourceTerm: string;
  translatedTerm: string;
}

export interface SubtitleEntry {
  id: string;
  index: number;
  startTime: string;
  endTime: string;
  sourceText: string;
  translatedText: string;
}

export interface TranslationTask {
  id: string;
  status: TaskStatus;
  inputType: InputType;
  sourceFileName: string;
  videoUrl?: string;
  targetLanguage: string;
  targetRegion?: string;
  translationModelId: string;
  glossaryModelId: string;
  totalSegments: number;
  completedSegments: number;
  glossary: GlossaryEntry[];
  subtitles: SubtitleEntry[];
  createdAt: Date;
}

// ===== Mock user =====
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

// ===== Context =====

interface AppState {
  user: User | null;
  login: () => void;
  logout: () => void;
  providers: ModelProvider[];
  addProvider: (p: ModelProvider) => void;
  removeProvider: (id: string) => void;
  updateProvider: (p: ModelProvider) => void;
  currentTask: TranslationTask | null;
  setCurrentTask: (t: TranslationTask | null) => void;
  updateCurrentTask: (partial: Partial<TranslationTask>) => void;
  taskHistory: TranslationTask[];
  addToHistory: (t: TranslationTask) => void;
}

const AppContext = createContext<AppState | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [providers, setProviders] = useState<ModelProvider[]>([]);
  const [currentTask, setCurrentTask] = useState<TranslationTask | null>(null);
  const [taskHistory, setTaskHistory] = useState<TranslationTask[]>([]);

  const login = useCallback(() => {
    setUser({
      id: "mock-user-1",
      name: "Demo User",
      email: "demo@example.com",
      avatar: "",
    });
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const addProvider = useCallback((p: ModelProvider) => {
    setProviders((prev) => [...prev, p]);
  }, []);

  const removeProvider = useCallback((id: string) => {
    setProviders((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const updateProvider = useCallback((p: ModelProvider) => {
    setProviders((prev) => prev.map((old) => (old.id === p.id ? p : old)));
  }, []);

  const updateCurrentTask = useCallback((partial: Partial<TranslationTask>) => {
    setCurrentTask((prev) => (prev ? { ...prev, ...partial } : null));
  }, []);

  const addToHistory = useCallback((t: TranslationTask) => {
    setTaskHistory((prev) => [t, ...prev]);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        login,
        logout,
        providers,
        addProvider,
        removeProvider,
        updateProvider,
        currentTask,
        setCurrentTask,
        updateCurrentTask,
        taskHistory,
        addToHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
