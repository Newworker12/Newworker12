export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type Status = 'new' | 'in_progress' | 'completed' | 'overdue' | 'cancelled';

export interface Task {
  id: number;
  title: string;
  description: string;
  author: string;
  assignee: string;
  deadline: string;
  priority: Priority;
  status: Status;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: number;
  task_id: number;
  author: string;
  text: string;
  created_at: string;
}

export interface HistoryEntry {
  id: number;
  task_id: number;
  field: string;
  field_label: string;
  old_value: string | null;
  old_label: string;
  new_value: string | null;
  new_label: string;
  changed_by: string;
  created_at: string;
}

export interface Stats {
  byStatus: Array<{ s: string; count: number }>;
  byPriority: Array<{ priority: string; count: number }>;
  overdue: Task[];
  upcoming: Task[];
  total: number;
  completed: number;
  completionRate: number;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
  critical: 'Критический',
};

export const STATUS_LABELS: Record<Status, string> = {
  new: 'Новое',
  in_progress: 'В работе',
  completed: 'Выполнено',
  overdue: 'Просрочено',
  cancelled: 'Отменено',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

export const STATUS_COLORS: Record<Status, string> = {
  new: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
  cancelled: 'bg-gray-100 text-gray-500',
};
