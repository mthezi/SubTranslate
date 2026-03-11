import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react";
import { toast } from "sonner";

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

// ===== Mock translations =====
const MOCK_TRANSLATIONS: Record<string, string> = {
  "Welcome to this tutorial on machine learning.": "欢迎来到这个机器学习教程。",
  "Today we'll cover the basics of neural networks.": "今天我们将介绍神经网络的基础知识。",
  "First, let's understand what a perceptron is.": "首先，让我们了解什么是感知机。",
  "A perceptron takes multiple inputs and produces a single output.": "感知机接收多个输入并产生一个输出。",
  "Each input is multiplied by a weight.": "每个输入都会乘以一个权重。",
  "The weighted sum is then passed through an activation function.": "加权总和随后通过激活函数进行处理。",
  "Common activation functions include ReLU and sigmoid.": "常见的激活函数包括 ReLU 和 Sigmoid。",
  "Multiple perceptrons form a layer in a neural network.": "多个感知机构成神经网络中的一层。",
  "Deep learning uses networks with many hidden layers.": "深度学习使用具有多个隐藏层的网络。",
  "Training involves adjusting weights using backpropagation.": "训练过程涉及使用反向传播来调整权重。",
};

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
  updateHistoryTask: (id: string, partial: Partial<TranslationTask>) => void;
  startBackgroundTranslation: (task: TranslationTask) => void;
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
  const activeTranslations = useRef<Set<string>>(new Set());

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
    setTaskHistory((prev) => {
      const exists = prev.find((p) => p.id === t.id);
      if (exists) {
        return prev.map((p) => (p.id === t.id ? t : p));
      }
      return [t, ...prev];
    });
  }, []);

  const updateHistoryTask = useCallback((id: string, partial: Partial<TranslationTask>) => {
    setTaskHistory((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...partial } : t))
    );
    // Also update currentTask if it matches
    setCurrentTask((prev) => (prev && prev.id === id ? { ...prev, ...partial } : prev));
  }, []);

  const startBackgroundTranslation = useCallback((task: TranslationTask) => {
    if (activeTranslations.current.has(task.id)) return;
    activeTranslations.current.add(task.id);

    // Save to history immediately with "translating" status
    const translatingTask = { ...task, status: "translating" as TaskStatus, completedSegments: 0 };
    addToHistory(translatingTask);

    // Run translation in background
    const runTranslation = async () => {
      const total = task.totalSegments;
      const subtitles = [...task.subtitles];

      for (let i = 0; i < total; i++) {
        await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));

        // Translate a batch of subtitles for this segment
        const batchSize = Math.ceil(subtitles.length / total);
        const start = i * batchSize;
        const end = Math.min(start + batchSize, subtitles.length);
        for (let j = start; j < end; j++) {
          subtitles[j] = {
            ...subtitles[j],
            translatedText: MOCK_TRANSLATIONS[subtitles[j].sourceText] || `[翻译] ${subtitles[j].sourceText}`,
          };
        }

        updateHistoryTask(task.id, {
          completedSegments: i + 1,
          subtitles: [...subtitles],
        });
      }

      // Mark completed
      updateHistoryTask(task.id, {
        status: "completed",
        completedSegments: total,
        subtitles: [...subtitles],
      });

      activeTranslations.current.delete(task.id);
      toast.success(`「${task.sourceFileName}」翻译完成！`, {
        action: {
          label: "查看结果",
          onClick: () => {
            // Set as current task so result page can show it
            setCurrentTask((prev) => {
              // Find the latest version from history
              return prev;
            });
          },
        },
        duration: 8000,
      });
    };

    runTranslation();
  }, [addToHistory, updateHistoryTask]);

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
        updateHistoryTask,
        startBackgroundTranslation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
