import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Task, Status, Priority } from '../types';
import { STATUS_LABELS, PRIORITY_LABELS } from '../types';
import { StatusBadge, PriorityBadge, DeadlineBadge } from '../components/StatusBadge';

const ALL_STATUSES: Status[] = ['new', 'in_progress', 'completed', 'overdue', 'cancelled'];
const ALL_PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low'];

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'created_at';
  const order = searchParams.get('order') || 'desc';

  const load = useCallback(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (search) params.search = search;
    if (sort) params.sort = sort;
    if (order) params.order = order;
    api.tasks.list(params).then(setTasks).finally(() => setLoading(false));
  }, [status, priority, search, sort, order]);

  useEffect(() => { load(); }, [load]);

  const setParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val); else next.delete(key);
    setSearchParams(next);
  };

  const toggleSort = (col: string) => {
    if (sort === col) setParam('order', order === 'asc' ? 'desc' : 'asc');
    else { setParam('sort', col); setParam('order', 'asc'); }
  };

  const SortIcon = ({ col }: { col: string }) =>
    sort === col ? <span className="ml-1 text-blue-500">{order === 'asc' ? '↑' : '↓'}</span> : <span className="ml-1 text-gray-300">↕</span>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-gray-800">Поручения</h2>
        <Link to="/tasks/new" className="btn-primary">➕ Создать поручение</Link>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="form-label">Поиск</label>
            <input
              className="form-input w-56"
              placeholder="Название, исполнитель..."
              value={search}
              onChange={e => setParam('search', e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Статус</label>
            <select className="form-input" value={status} onChange={e => setParam('status', e.target.value)}>
              <option value="">Все статусы</option>
              {ALL_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Приоритет</label>
            <select className="form-input" value={priority} onChange={e => setParam('priority', e.target.value)}>
              <option value="">Все приоритеты</option>
              {ALL_PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
            </select>
          </div>
          {(status || priority || search) && (
            <button className="btn-secondary" onClick={() => setSearchParams({})}>✕ Сбросить</button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-10 text-gray-400">Загрузка...</div>
      ) : tasks.length === 0 ? (
        <div className="card text-center py-10 text-gray-400">
          <p className="text-lg mb-2">Поручений не найдено</p>
          <Link to="/tasks/new" className="btn-primary inline-flex">➕ Создать первое поручение</Link>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" onClick={() => toggleSort('title')}>
                  Название <SortIcon col="title" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Исполнитель</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" onClick={() => toggleSort('deadline')}>
                  Срок <SortIcon col="deadline" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" onClick={() => toggleSort('priority')}>
                  Приоритет <SortIcon col="priority" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none" onClick={() => toggleSort('status')}>
                  Статус <SortIcon col="status" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Автор</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.map(task => (
                <tr key={task.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/tasks/${task.id}`} className="font-medium text-gray-900 hover:text-blue-600 line-clamp-2 max-w-xs block">
                      {task.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{task.assignee}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <DeadlineBadge deadline={task.deadline} status={task.status} />
                  </td>
                  <td className="px-4 py-3"><PriorityBadge priority={task.priority} /></td>
                  <td className="px-4 py-3"><StatusBadge status={task.status} /></td>
                  <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{task.author}</td>
                  <td className="px-4 py-3">
                    <Link to={`/tasks/${task.id}`} className="text-blue-600 hover:underline text-xs whitespace-nowrap">
                      Открыть →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-2 text-xs text-gray-400 border-t border-gray-100">
            Найдено: {tasks.length} поручений
          </div>
        </div>
      )}
    </div>
  );
}
