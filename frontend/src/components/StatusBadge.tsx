import type { Priority, Status } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS, PRIORITY_COLORS, STATUS_COLORS } from '../types';

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`badge ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`badge ${PRIORITY_COLORS[priority]}`}>
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function DeadlineBadge({ deadline, status }: { deadline: string; status: Status }) {
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(); soon.setDate(soon.getDate() + 3);
  const soonStr = soon.toISOString().slice(0, 10);
  const isOverdue = status !== 'completed' && status !== 'cancelled' && deadline < today;
  const isSoon = !isOverdue && status !== 'completed' && status !== 'cancelled' && deadline <= soonStr;
  const cls = isOverdue ? 'text-red-600 font-semibold' : isSoon ? 'text-orange-600 font-medium' : 'text-gray-600';
  const d = new Date(deadline + 'T00:00:00');
  const formatted = d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  return <span className={`text-sm ${cls}`}>{formatted}{isOverdue ? ' ⚠️' : isSoon ? ' ⏰' : ''}</span>;
}
