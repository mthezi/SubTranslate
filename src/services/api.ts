import {
  ModelProvider, ProviderCreate, ProviderUpdate,
  TranslationTask, TaskCreate, TaskUpdate,
  GlossaryEntry, GlossaryUpdate,
  SubtitleEntry, SubtitleUpdate,
  UploadResponse
} from './types';

// API base URL - can be overridden by environment variable
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new ApiError(response.status, error.detail || error.message || 'Request failed');
  }

  // 204 No Content
  if (response.status === 204) return undefined as T;

  return response.json();
}

// ========= Providers API =========
export const providersApi = {
  list: () => request<ModelProvider[]>('/api/providers'),

  create: (data: ProviderCreate) =>
    request<ModelProvider>('/api/providers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: ProviderUpdate) =>
    request<ModelProvider>(`/api/providers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/api/providers/${id}`, { method: 'DELETE' }),

  validate: (id: string) =>
    request<{ valid: boolean; message?: string }>(`/api/providers/${id}/validate`, {
      method: 'POST',
    }),

  getModels: (id: string) =>
    request<string[]>(`/api/providers/${id}/models`),

  validateCredentials: (baseUrl: string, apiKey: string) =>
    request<{ valid: boolean; models?: string[]; message?: string }>('/api/providers/validate-credentials', {
      method: 'POST',
      body: JSON.stringify({ base_url: baseUrl, api_key: apiKey }),
    }),
};

// ========= Tasks API =========
export const tasksApi = {
  list: (page = 1, limit = 20) =>
    request<{ items: TranslationTask[]; total: number }>(`/api/tasks?page=${page}&limit=${limit}`),

  create: (data: TaskCreate) =>
    request<TranslationTask>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  get: (id: string) =>
    request<TranslationTask>(`/api/tasks/${id}`),

  update: (id: string, data: TaskUpdate) =>
    request<TranslationTask>(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<void>(`/api/tasks/${id}`, { method: 'DELETE' }),

  retry: (id: string) =>
    request<TranslationTask>(`/api/tasks/${id}/retry`, { method: 'POST' }),

  start: (id: string) =>
    request<TranslationTask>(`/api/tasks/${id}/start`, { method: 'POST' }),
};

// ========= Glossary API =========
export const glossaryApi = {
  get: (taskId: string) =>
    request<GlossaryEntry[]>(`/api/tasks/${taskId}/glossary`),

  update: (taskId: string, data: GlossaryUpdate) =>
    request<GlossaryEntry[]>(`/api/tasks/${taskId}/glossary`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  confirm: (taskId: string) =>
    request<void>(`/api/tasks/${taskId}/glossary/confirm`, { method: 'POST' }),
};

// ========= Subtitles API =========
export const subtitlesApi = {
  list: (taskId: string) =>
    request<SubtitleEntry[]>(`/api/tasks/${taskId}/subtitles`),

  update: (taskId: string, idx: number, data: SubtitleUpdate) =>
    request<SubtitleEntry>(`/api/tasks/${taskId}/subtitles/${idx}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  retry: (taskId: string, idx: number) =>
    request<SubtitleEntry>(`/api/tasks/${taskId}/subtitles/${idx}/retry`, {
      method: 'POST',
    }),

  export: (taskId: string, format: 'srt' | 'vtt' | 'txt') =>
    fetch(`${API_BASE_URL}/api/tasks/${taskId}/export?format=${format}`).then(r => r.blob()),
};

// ========= Upload API =========
export const uploadApi = {
  video: (file: File, onProgress?: (percent: number) => void): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(JSON.parse(xhr.responseText));
        } else {
          reject(new ApiError(xhr.status, xhr.responseText || 'Upload failed'));
        }
      };

      xhr.onerror = () => reject(new ApiError(0, 'Network error'));

      xhr.open('POST', `${API_BASE_URL}/api/upload/video`);
      xhr.send(formData);
    });
  },

  subtitle: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/api/upload/subtitle`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new ApiError(response.status, error.detail || 'Upload failed');
    }

    return response.json();
  },
};

export { ApiError };
export default { providersApi, tasksApi, glossaryApi, subtitlesApi, uploadApi };
