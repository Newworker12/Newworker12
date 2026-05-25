import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Task, Priority, Status } from '../types';
import { PRIORITY_LABELS, STATUS_LABELS } from '../types';

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'critical'];
const STATUSES: Status[] = ['new', 'in_progress', 'completed', 'cancelled'];

export default function TaskForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    description: '',
    author: '',
    assignee: '',
    deadline: '',
    priority: 'medium' as Priority,
    status: 'new' as Status,
    changed_by: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  useEffect(() => {
    if (isEdit && id) {
      api.tasks.get(Number(id)).then(task => {
        setForm({
          title: task.title,
          description: task.description || '',
          author: task.author,
          assignee: task.assignee,
          deadline: task.deadline,
          priority: task.priority,
          status: task.status,
          changed_by: '',
        });
      }).finally(() => setFetchLoading(false));
    }
  }, [id, isEdit]);

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim() || !form.assignee.trim() || !form.deadline) {
      setError('Заполните все обязательные поля');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isEdit && id) {
        await api.tasks.update(Number(id), { ...form, changed_by: form.changed_by || form.author });
        navigate(`/tasks/${id}`);
      } else {
        const task = await api.tasks.create(form);
        navigate(`/tasks/${task.id}`);
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="text-center py-20 text-gray-400">Загрузка...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="btn-secondary text-sm">← Назад</button>
        <h2 className="text-xl font-bold text-gray-800">
          {isEdit ? 'Редактировать поручение' : 'Новое поручение'}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
        )}

        <div>
          <label className="form-label">Название поручения <span className="text-red-500">*</span></label>
          <input className="form-input" value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="Краткое название поручения" maxLength={200} required />
        </div>

        <div>
          <label className="form-label">Описание</label>
          <textarea className="form-input resize-none" rows={4} value={form.description}
            onChange={e => set('description', e.target.value)}
            placeholder="Подробное описание задачи, требования, ожидаемый результат..." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="form-label">Автор / Постановщик <span className="text-red-500">*</span></label>
            <input className="form-input" value={form.author} onChange={e => set('author', e.target.value)}
              placeholder="ФИО или должность" required />
          </div>
          <div>
            <label className="form-label">Исполнитель <span className="text-red-500">*</span></label>
            <input className="form-input" value={form.assignee} onChange={e => set('assignee', e.target.value)}
              placeholder="ФИО или должность" required />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="form-label">Срок исполнения <span className="text-red-500">*</span></label>
            <input type="date" className="form-input" value={form.deadline}
              onChange={e => set('deadline', e.target.value)} required />
          </div>
          <div>
            <label className="form-label">Приоритет</label>
            <select className="form-input" value={form.priority} onChange={e => set('priority', e.target.value)}>
              {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Статус</label>
            <select className="form-input" value={form.status} onChange={e => set('status', e.target.value)}>
              {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </div>
        </div>

        {isEdit && (
          <div>
            <label className="form-label">Кто вносит изменение</label>
            <input className="form-input" value={form.changed_by} onChange={e => set('changed_by', e.target.value)}
              placeholder="ФИО (для истории изменений)" />
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Сохранение...' : isEdit ? '💾 Сохранить изменения' : '✅ Создать поручение'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Отмена</button>
        </div>
      </form>
    </div>
  );
}
