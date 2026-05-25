import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { api } from '../api/client';
import type { Stats } from '../types';
import { STATUS_LABELS, PRIORITY_LABELS } from '../types';
import { StatusBadge, PriorityBadge, DeadlineBadge } from '../components/StatusBadge';

const STATUS_CHART_COLORS: Record<string, string> = {
  new: '#3b82f6',
  in_progress: '#f59e0b',
  completed: '#22c55e',
  overdue: '#ef4444',
  cancelled: '#9ca3af',
};

const PRIORITY_CHART_COLORS: Record<string, string> = {
  low: '#9ca3af',
  medium: '#3b82f6',
  high: '#f97316',
  critical: '#ef4444',
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.stats.get().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20 text-gray-400">Загрузка...</div>;
  if (!stats) return null;

  const statusData = stats.byStatus.map(r => ({
    name: STATUS_LABELS[r.s as keyof typeof STATUS_LABELS] || r.s,
    value: r.count,
    key: r.s,
  }));

  const priorityData = stats.byPriority.map(r => ({
    name: PRIORITY_LABELS[r.priority as keyof typeof PRIORITY_LABELS] || r.priority,
    value: r.count,
    key: r.priority,
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Дашборд</h2>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard label="Всего поручений" value={stats.total} color="blue" icon="📋" />
        <KpiCard label="Выполнено" value={stats.completed} color="green" icon="✅" />
        <KpiCard label="Просрочено" value={stats.overdue.length} color="red" icon="⚠️" />
        <KpiCard label="% выполнения" value={`${stats.completionRate}%`} color="purple" icon="📈" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">По статусу</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {statusData.map((entry) => (
                    <Cell key={entry.key} fill={STATUS_CHART_COLORS[entry.key] || '#ccc'} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm">Нет данных</p>}
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-700 mb-4">По приоритету</h3>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={priorityData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" name="Кол-во">
                  {priorityData.map((entry) => (
                    <Cell key={entry.key} fill={PRIORITY_CHART_COLORS[entry.key] || '#ccc'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-400 text-sm">Нет данных</p>}
        </div>
      </div>

      {/* Overdue and upcoming */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-red-600 mb-3 flex items-center gap-2">
            <span>⚠️</span> Просроченные поручения ({stats.overdue.length})
          </h3>
          {stats.overdue.length === 0 ? (
            <p className="text-gray-400 text-sm">Просроченных поручений нет</p>
          ) : (
            <ul className="space-y-2">
              {stats.overdue.slice(0, 5).map(t => (
                <li key={t.id} className="flex items-start gap-2 p-2 bg-red-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <Link to={`/tasks/${t.id}`} className="text-sm font-medium text-gray-800 hover:text-blue-600 block truncate">{t.title}</Link>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">{t.assignee}</span>
                      <DeadlineBadge deadline={t.deadline} status={t.status} />
                    </div>
                  </div>
                  <PriorityBadge priority={t.priority} />
                </li>
              ))}
              {stats.overdue.length > 5 && (
                <li><Link to="/tasks?status=overdue" className="text-sm text-blue-600 hover:underline">Ещё {stats.overdue.length - 5}...</Link></li>
              )}
            </ul>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold text-orange-600 mb-3 flex items-center gap-2">
            <span>⏰</span> Срок истекает (3 дня) ({stats.upcoming.length})
          </h3>
          {stats.upcoming.length === 0 ? (
            <p className="text-gray-400 text-sm">Нет поручений с истекающим сроком</p>
          ) : (
            <ul className="space-y-2">
              {stats.upcoming.slice(0, 5).map(t => (
                <li key={t.id} className="flex items-start gap-2 p-2 bg-orange-50 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <Link to={`/tasks/${t.id}`} className="text-sm font-medium text-gray-800 hover:text-blue-600 block truncate">{t.title}</Link>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">{t.assignee}</span>
                      <DeadlineBadge deadline={t.deadline} status={t.status} />
                    </div>
                  </div>
                  <StatusBadge status={t.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, color, icon }: { label: string; value: number | string; color: string; icon: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    red: 'bg-red-50 border-red-200 text-red-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
  };
  return (
    <div className={`rounded-xl border p-4 ${colors[color]}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm opacity-75">{label}</div>
    </div>
  );
}
