const express = require('express');
const router = express.Router();
const db = require('../db');

const PRIORITY_LABELS = { low: 'Низкий', medium: 'Средний', high: 'Высокий', critical: 'Критический' };
const STATUS_LABELS = { new: 'Новое', in_progress: 'В работе', completed: 'Выполнено', overdue: 'Просрочено', cancelled: 'Отменено' };

function checkOverdue(tasks) {
  const today = new Date().toISOString().slice(0, 10);
  return tasks.map(t => {
    if (t.status !== 'completed' && t.status !== 'cancelled' && t.deadline < today) {
      return { ...t, status: 'overdue' };
    }
    return t;
  });
}

// GET /api/tasks
router.get('/', (req, res) => {
  const { status, priority, assignee, search, sort = 'created_at', order = 'desc' } = req.query;
  const allowed_sort = ['created_at', 'deadline', 'priority', 'status', 'title'];
  const sortCol = allowed_sort.includes(sort) ? sort : 'created_at';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';

  let where = [];
  let params = [];

  if (status) { where.push('status = ?'); params.push(status); }
  if (priority) { where.push('priority = ?'); params.push(priority); }
  if (assignee) { where.push('assignee LIKE ?'); params.push(`%${assignee}%`); }
  if (search) {
    where.push('(title LIKE ? OR description LIKE ? OR author LIKE ? OR assignee LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }

  const sql = `SELECT * FROM tasks${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY ${sortCol} ${sortOrder}`;
  let tasks = db.prepare(sql).all(...params);
  tasks = checkOverdue(tasks);
  res.json(tasks);
});

// GET /api/tasks/:id
router.get('/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Поручение не найдено' });
  const [t] = checkOverdue([task]);
  res.json(t);
});

// POST /api/tasks
router.post('/', (req, res) => {
  const { title, description, author, assignee, deadline, priority = 'medium', status = 'new' } = req.body;
  if (!title || !author || !assignee || !deadline) {
    return res.status(400).json({ error: 'Обязательные поля: title, author, assignee, deadline' });
  }
  const result = db.prepare(`
    INSERT INTO tasks (title, description, author, assignee, deadline, priority, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(title, description || '', author, assignee, deadline, priority, status);

  db.prepare('INSERT INTO history (task_id, field, old_value, new_value, changed_by) VALUES (?, ?, ?, ?, ?)').run(
    result.lastInsertRowid, 'status', null, status, author
  );

  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(task);
});

// PUT /api/tasks/:id
router.put('/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Поручение не найдено' });

  const { title, description, author, assignee, deadline, priority, status, changed_by } = req.body;
  const updater = changed_by || author || 'Система';

  const fields = { title, description, assignee, deadline, priority, status };
  const tracked = ['assignee', 'deadline', 'priority', 'status'];
  const sets = [];
  const params = [];

  for (const [key, val] of Object.entries(fields)) {
    if (val !== undefined) {
      sets.push(`${key} = ?`);
      params.push(val);
      if (tracked.includes(key) && task[key] !== val) {
        db.prepare('INSERT INTO history (task_id, field, old_value, new_value, changed_by) VALUES (?, ?, ?, ?, ?)').run(
          task.id, key, task[key], val, updater
        );
      }
    }
  }

  if (sets.length === 0) return res.json(task);
  sets.push("updated_at = datetime('now')");
  params.push(task.id);

  db.prepare(`UPDATE tasks SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(task.id);
  const [t] = checkOverdue([updated]);
  res.json(t);
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Поручение не найдено' });
  db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
