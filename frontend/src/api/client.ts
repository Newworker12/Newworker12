import type { Task, Comment, HistoryEntry, Stats } from '../types';

const BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Ошибка запроса');
  }
  return res.json();
}

export const api = {
  tasks: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<Task[]>(`/tasks${qs}`);
    },
    get: (id: number) => request<Task>(`/tasks/${id}`),
    create: (data: Partial<Task>) => request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: Partial<Task> & { changed_by?: string }) =>
      request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: number) => request<{ success: boolean }>(`/tasks/${id}`, { method: 'DELETE' }),
  },
  comments: {
    list: (taskId: number) => request<Comment[]>(`/tasks/${taskId}/comments`),
    create: (taskId: number, data: { author: string; text: string }) =>
      request<Comment>(`/tasks/${taskId}/comments`, { method: 'POST', body: JSON.stringify(data) }),
    delete: (taskId: number, commentId: number) =>
      request<{ success: boolean }>(`/tasks/${taskId}/comments/${commentId}`, { method: 'DELETE' }),
  },
  history: {
    list: (taskId: number) => request<HistoryEntry[]>(`/tasks/${taskId}/history`),
  },
  stats: {
    get: () => request<Stats>('/stats'),
  },
};
