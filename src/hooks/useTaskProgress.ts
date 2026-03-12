import { useEffect, useRef, useState, useCallback } from 'react';
import { ProgressUpdate, TaskStatus } from '../services/types';

interface TaskProgressState {
  status?: TaskStatus;
  current_step?: string;
  progress: number;
  message?: string;
  error?: string;
  isConnected: boolean;
}

const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL || 'ws://localhost:8000';

export function useTaskProgress(taskId: string | null) {
  const [state, setState] = useState<TaskProgressState>({
    progress: 0,
    isConnected: false,
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const mountedRef = useRef(true);

  const connect = useCallback(() => {
    if (!taskId || !mountedRef.current) return;

    const ws = new WebSocket(`${WS_BASE_URL}/ws/tasks/${taskId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      if (mountedRef.current) {
        setState(prev => ({ ...prev, isConnected: true }));
      }
    };

    ws.onmessage = (event) => {
      if (!mountedRef.current) return;

      try {
        const data: ProgressUpdate = JSON.parse(event.data);

        setState(prev => {
          const progress = data.total_segments && data.completed_segments
            ? Math.round((data.completed_segments / data.total_segments) * 100)
            : prev.progress;

          return {
            ...prev,
            status: data.status ?? prev.status,
            current_step: data.current_step ?? prev.current_step,
            progress,
            message: data.message ?? prev.message,
            error: data.error,
          };
        });
      } catch (e) {
        console.error('Failed to parse progress update:', e);
      }
    };

    ws.onerror = () => {
      if (mountedRef.current) {
        setState(prev => ({ ...prev, isConnected: false }));
      }
    };

    ws.onclose = () => {
      if (mountedRef.current) {
        setState(prev => ({ ...prev, isConnected: false }));
        // 5 秒后重连
        reconnectTimeoutRef.current = setTimeout(connect, 5000);
      }
    };
  }, [taskId]);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  return state;
}
