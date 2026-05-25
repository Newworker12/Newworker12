const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('../db');

const FIELD_LABELS = {
  status: 'Статус',
  priority: 'Приоритет',
  assignee: 'Исполнитель',
  deadline: 'Срок',
};

const STATUS_LABELS = {
  new: 'Новое', in_progress: 'В работе', completed: 'Выполнено',
  overdue: 'Просрочено', cancelled: 'Отменено',
};

const PRIORITY_LABELS = {
  low: 'Низкий', medium: 'Средний', high: 'Высокий', critical: 'Критический',
};

function label(field, val) {
  if (!val) return '—';
  if (field === 'status') return STATUS_LABELS[val] || val;
  if (field === 'priority') return PRIORITY_LABELS[val] || val;
  return val;
}

// GET /api/tasks/:id/history
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM history WHERE task_id = ? ORDER BY created_at DESC').all(req.params.id);
  const result = rows.map(r => ({
    ...r,
    field_label: FIELD_LABELS[r.field] || r.field,
    old_label: label(r.field, r.old_value),
    new_label: label(r.field, r.new_value),
  }));
  res.json(result);
});

module.exports = router;
