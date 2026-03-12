import { createContext, useContext, useState, useCallback, useRef, useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { providersApi, tasksApi, ApiError } from "@/services/api";
import type {
  ModelProvider as ApiProvider,
  TranslationTask as ApiTask,
} from "@/services/types";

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

// ===== Local user =====
export interface User {
  id: string;
  name: string;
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

// ===== Conversion helpers =====

function apiProviderToFrontend(p: ApiProvider): ModelProvider {
  return {
    id: p.id,
    name: p.name,
    baseUrl: p.base_url,
    apiKey: "••••••",
    models: p.models_cache || [],
  };
}

function apiTaskToFrontend(t: ApiTask): TranslationTask {
  return {
    id: t.id,
    status: t.status as TaskStatus,
    inputType: t.input_type as InputType,
    sourceFileName: t.source_file_name,
    videoUrl: t.video_url,
    targetLanguage: t.target_language,
    targetRegion: t.target_region,
    translationModelId: t.translation_model_id || "",
    glossaryModelId: t.glossary_model_id || "",
    totalSegments: t.total_segments,
    completedSegments: t.completed_segments,
    glossary: [],
    subtitles: [],
    createdAt: new Date(t.created_at),
  };
}

// ===== Context =====

interface AppState {
  user: User;
  providers: ModelProvider[];
  addProvider: (p: ModelProvider) => Promise<void>;
  removeProvider: (id: string) => Promise<void>;
  updateProvider: (p: ModelProvider) => Promise<void>;
  currentTask: TranslationTask | null;
  setCurrentTask: (t: TranslationTask | null) => void;
  updateCurrentTask: (partial: Partial<TranslationTask>) => void;
  taskHistory: TranslationTask[];
  addToHistory: (t: TranslationTask) => Promise<void>;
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
  const [user] = useState<User>({ id: "local-user", name: "Local User" });
  const [providers, setProviders] = useState<ModelProvider[]>([]);
  const [currentTask, setCurrentTask] = useState<TranslationTask | null>(null);
  const [taskHistory, setTaskHistory] = useState<TranslationTask[]>([]);
  const activeTranslations = useRef<Set<string>>(new Set());

  // 启动时从 API 加载 providers
  useEffect(() => {
    providersApi.list().then((apiProviders) => {
      setProviders(apiProviders.map(apiProviderToFrontend));
    }).catch((e) => {
      console.error("Failed to load providers:", e);
    });
  }, []);

  // 启动时从 API 加载 taskHistory
  useEffect(() => {
    tasksApi.list(1, 50).then(({ items }) => {
      setTaskHistory(items.map(apiTaskToFrontend));
    }).catch((e) => {
      console.error("Failed to load tasks:", e);
    });
  }, []);

  const addProvider = useCallback(async (p: ModelProvider) => {
    try {
      const created = await providersApi.create({
        name: p.name,
        base_url: p.baseUrl,
        api_key: p.apiKey,
      });
      setProviders((prev) => [...prev, apiProviderToFrontend(created)]);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "保存失败";
      toast.error(msg);
      throw e;
    }
  }, []);

  const removeProvider = useCallback(async (id: string) => {
    try {
      await providersApi.delete(id);
      setProviders((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "删除失败";
      toast.error(msg);
      throw e;
    }
  }, []);

  const updateProvider = useCallback(async (p: ModelProvider) => {
    try {
      const updated = await providersApi.update(p.id, {
        name: p.name,
        base_url: p.baseUrl,
        // 只在用户填写了新 key 时才传递（非掩码值）
        ...(p.apiKey && p.apiKey !== "••••••" ? { api_key: p.apiKey } : {}),
      });
      setProviders((prev) =>
        prev.map((old) => (old.id === p.id ? apiProviderToFrontend(updated) : old))
      );
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "更新失败";
      toast.error(msg);
      throw e;
    }
  }, []);

  const updateCurrentTask = useCallback((partial: Partial<TranslationTask>) => {
    setCurrentTask((prev) => (prev ? { ...prev, ...partial } : null));
  }, []);

  const addToHistory = useCallback(async (t: TranslationTask) => {
    try {
      const created = await tasksApi.create({
        input_type: t.inputType,
        source_file_name: t.sourceFileName,
        video_url: t.videoUrl,
        target_language: t.targetLanguage,
        target_region: t.targetRegion,
        translation_model_id: t.translationModelId || undefined,
        glossary_model_id: t.glossaryModelId || undefined,
      });
      const frontendTask: TranslationTask = {
        ...t,
        id: created.id,
        createdAt: new Date(created.created_at),
      };
      setTaskHistory((prev) => {
        const exists = prev.find((p) => p.id === frontendTask.id);
        if (exists) {
          return prev.map((p) => (p.id === frontendTask.id ? frontendTask : p));
        }
        return [frontendTask, ...prev];
      });
    } catch (e) {
      // 创建任务失败时回退到本地状态
      console.error("Failed to create task via API, using local state:", e);
      setTaskHistory((prev) => {
        const exists = prev.find((p) => p.id === t.id);
        if (exists) {
          return prev.map((p) => (p.id === t.id ? t : p));
        }
        return [t, ...prev];
      });
    }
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

    // Run translation in background (Mock implementation)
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
            setCurrentTask((prev) => prev);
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
