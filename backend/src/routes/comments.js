const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('../db');

// GET /api/tasks/:id/comments
router.get('/', (req, res) => {
  const comments = db.prepare('SELECT * FROM comments WHERE task_id = ? ORDER BY created_at ASC').all(req.params.id);
  res.json(comments);
});

// POST /api/tasks/:id/comments
router.post('/', (req, res) => {
  const { author, text } = req.body;
  if (!author || !text) return res.status(400).json({ error: 'Обязательные поля: author, text' });

  const task = db.prepare('SELECT id FROM tasks WHERE id = ?').get(req.params.id);
  if (!task) return res.status(404).json({ error: 'Поручение не найдено' });

  const result = db.prepare('INSERT INTO comments (task_id, author, text) VALUES (?, ?, ?)').run(req.params.id, author, text);
  const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(comment);
});

// DELETE /api/tasks/:taskId/comments/:commentId
router.delete('/:commentId', (req, res) => {
  db.prepare('DELETE FROM comments WHERE id = ? AND task_id = ?').run(req.params.commentId, req.params.id);
  res.json({ success: true });
});

module.exports = router;
