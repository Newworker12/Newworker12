import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import type { Task, Comment, HistoryEntry, Status } from '../types';
import { STATUS_LABELS, PRIORITY_LABELS } from '../types';
import { StatusBadge, PriorityBadge, DeadlineBadge } from '../components/StatusBadge';

const QUICK_STATUSES: Status[] = ['new', 'in_progress', 'completed', 'cancelled'];

function formatDateTime(dt: string) {
  const d = new Date(dt);
  return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'comments' | 'history'>('comments');
  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusBy, setStatusBy] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadAll = () => {
    if (!id) return;
    const tid = Number(id);
    Promise.all([
      api.tasks.get(tid),
      api.comments.list(tid),
      api.history.list(tid),
    ]).then(([t, c, h]) => {
      setTask(t);
      setComments(c);
      setHistory(h);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadAll(); }, [id]);

  const changeStatus = async (status: Status) => {
    if (!task) return;
    await api.tasks.update(task.id, { status, changed_by: statusBy || 'Система' });
    loadAll();
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !commentText.trim() || !commentAuthor.trim()) return;
    setSubmitting(true);
    await api.comments.create(task.id, { author: commentAuthor, text: commentText });
    setCommentText('');
    const updated = await api.comments.list(task.id);
    setComments(updated);
    setSubmitting(false);
  };

  const deleteTask = async () => {
    if (!task) return;
    await api.tasks.delete(task.id);
    navigate('/tasks');
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>;
  if (!task) return <div className="text-center py-20 text-gray-500">Поручение не найдено. <Link to="/tasks" className="text-blue-600 hover:underline">К списку</Link></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/tasks')} className="btn-secondary text-sm">← Назад</button>
          <span className="text-gray-400 text-sm">#{task.id}</span>
        </div>
        <div className="flex gap-2">
          <Link to={`/tasks/${task.id}/edit`} className="btn-secondary text-sm">✏️ Редактировать</Link>
          {!confirmDelete ? (
            <button className="btn-danger text-sm" onClick={() => setConfirmDelete(true)}>🗑️ Удалить</button>
          ) : (
            <div className="flex gap-2 items-center">
              <span className="text-sm text-red-600">Удалить?</span>
              <button className="btn-danger text-sm" onClick={deleteTask}>Да</button>
              <button className="btn-secondary text-sm" onClick={() => setConfirmDelete(false)}>Нет</button>
            </div>
          )}
        </div>
      </div>

      {/* Main info */}
      <div className="card">
        <div className="flex items-start gap-3 mb-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 mb-1">{task.title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
          </div>
        </div>

        {task.description && (
          <div className="bg-gray-50 rounded-lg p-3 mb-4 text-sm text-gray-700 whitespace-pre-wrap">
            {task.description}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <InfoItem label="Автор" value={task.author} />
          <InfoItem label="Исполнитель" value={task.assignee} />
          <InfoItem label="Срок" value={<DeadlineBadge deadline={task.deadline} status={task.status} />} />
          <InfoItem label="Создано" value={formatDateTime(task.created_at)} />
        </div>
      </div>

      {/* Quick status change */}
      <div className="card">
        <h3 className="font-semibold text-gray-700 mb-3">Быстрое изменение статуса</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {QUICK_STATUSES.map(s => (
            <button
              key={s}
              onClick={() => changeStatus(s)}
              disabled={task.status === s}
              className={`btn text-sm ${task.status === s ? 'opacity-50 cursor-not-allowed bg-gray-100 text-gray-500 border border-gray-200' : 'btn-secondary'}`}
            >
              {STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <input
            className="form-input max-w-xs"
            placeholder="Кто изменяет статус (ФИО)"
            value={statusBy}
            onChange={e => setStatusBy(e.target.value)}
          />
        </div>
      </div>

      {/* Tabs: comments & history */}
      <div className="card p-0">
        <div className="flex border-b border-gray-200">
          <button
            className={`px-5 py-3 text-sm font-medium transition-colors ${activeTab === 'comments' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('comments')}
          >
            💬 Комментарии ({comments.length})
          </button>
          <button
            className={`px-5 py-3 text-sm font-medium transition-colors ${activeTab === 'history' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            onClick={() => setActiveTab('history')}
          >
            📝 История изменений ({history.length})
          </button>
        </div>

        <div className="p-5">
          {activeTab === 'comments' && (
            <div className="space-y-4">
              {comments.length === 0 && <p className="text-gray-400 text-sm">Комментариев пока нет</p>}
              {comments.map(c => (
                <div key={c.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {c.author[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-3">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-800">{c.author}</span>
                      <span className="text-xs text-gray-400">{formatDateTime(c.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{c.text}</p>
                  </div>
                </div>
              ))}

              <form onSubmit={addComment} className="mt-4 space-y-2 border-t border-gray-100 pt-4">
                <input className="form-input" placeholder="Ваше имя / ФИО" value={commentAuthor}
                  onChange={e => setCommentAuthor(e.target.value)} required />
                <textarea className="form-input resize-none" rows={3} placeholder="Текст комментария..."
                  value={commentText} onChange={e => setCommentText(e.target.value)} required />
                <button type="submit" className="btn-primary text-sm" disabled={submitting}>
                  {submitting ? 'Отправка...' : '💬 Добавить комментарий'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-2">
              {history.length === 0 && <p className="text-gray-400 text-sm">История изменений пуста</p>}
              {history.map(h => (
                <div key={h.id} className="flex gap-3 items-start py-2 border-b border-gray-50 last:border-0">
                  <span className="text-lg">📝</span>
                  <div className="flex-1 text-sm">
                    <span className="font-medium text-gray-800">{h.changed_by}</span>
                    {' изменил(а) '}
                    <span className="font-medium text-gray-700">«{h.field_label}»</span>
                    {h.old_value && <><span className="text-gray-400"> с </span><span className="text-red-600 line-through">{h.old_label}</span></>}
                    <span className="text-gray-400"> на </span>
                    <span className="text-green-600 font-medium">{h.new_label}</span>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{formatDateTime(h.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
      <div className="text-sm font-medium text-gray-800">{value}</div>
    </div>
  );
}
