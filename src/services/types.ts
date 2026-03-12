// API Types for Subtitle Translator

export type TaskStatus =
  | 'pending'
  | 'downloading'
  | 'extracting'
  | 'segmenting'
  | 'glossary_review'
  | 'translating'
  | 'completed'
  | 'failed';

export type InputType = 'subtitle_only' | 'video_upload' | 'video_url';

// Provider types
export interface ModelProvider {
  id: string;
  name: string;
  base_url: string;
  api_key: string; // Only for display, encrypted in backend
  models_cache?: string[];
  created_at: string;
  updated_at: string;
}

export interface ProviderCreate {
  name: string;
  base_url: string;
  api_key: string;
}

export interface ProviderUpdate {
  name?: string;
  base_url?: string;
  api_key?: string;
}

// Task types
export interface TranslationTask {
  id: string;
  status: TaskStatus;
  input_type: InputType;
  source_file_name: string;
  video_url?: string;
  video_file_path?: string;
  subtitle_file_path?: string;
  target_language: string;
  target_region?: string;
  translation_model_id?: string;
  glossary_model_id?: string;
  total_segments: number;
  completed_segments: number;
  created_at: string;
  updated_at: string;
}

export interface TaskCreate {
  input_type: InputType;
  source_file_name: string;
  video_url?: string;
  target_language: string;
  target_region?: string;
  translation_model_id?: string;
  glossary_model_id?: string;
}

export interface TaskUpdate {
  target_language?: string;
  target_region?: string;
  translation_model_id?: string;
  glossary_model_id?: string;
}

// Glossary types
export interface GlossaryEntry {
  id: string;
  task_id: string;
  source_term: string;
  translated_term?: string;
}

export interface GlossaryUpdate {
  entries: Array<{
    id?: string;
    source_term: string;
    translated_term?: string;
  }>;
}

// Subtitle types
export interface SubtitleEntry {
  id: string;
  task_id: string;
  index: number;
  start_time: string;
  end_time: string;
  source_text: string;
  translated_text?: string;
  segment_id?: number;
}

export interface SubtitleUpdate {
  translated_text: string;
}

// Progress update from WebSocket
export interface ProgressUpdate {
  task_id: string;
  status?: TaskStatus;
  current_step?: string;
  total_segments?: number;
  completed_segments?: number;
  message?: string;
  error?: string;
}

// Upload response
export interface UploadResponse {
  file_path: string;
  file_name: string;
  file_size: number;
}

// API response wrapper
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
