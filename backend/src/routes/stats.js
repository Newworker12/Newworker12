const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const soon = new Date(); soon.setDate(soon.getDate() + 3);
  const soonStr = soon.toISOString().slice(0, 10);

  const byStatus = db.prepare(`
    SELECT
      CASE WHEN status != 'completed' AND status != 'cancelled' AND deadline < ? THEN 'overdue' ELSE status END as s,
      COUNT(*) as count
    FROM tasks GROUP BY s
  `).all(today);

  const byPriority = db.prepare('SELECT priority, COUNT(*) as count FROM tasks GROUP BY priority').all();

  const overdue = db.prepare(`
    SELECT * FROM tasks WHERE status != 'completed' AND status != 'cancelled' AND deadline < ?
    ORDER BY deadline ASC
  `).all(today);

  const upcoming = db.prepare(`
    SELECT * FROM tasks WHERE status != 'completed' AND status != 'cancelled'
    AND deadline >= ? AND deadline <= ?
    ORDER BY deadline ASC
  `).all(today, soonStr);

  const total = db.prepare('SELECT COUNT(*) as c FROM tasks').get().c;
  const completed = db.prepare("SELECT COUNT(*) as c FROM tasks WHERE status = 'completed'").get().c;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  res.json({
    byStatus,
    byPriority,
    overdue,
    upcoming,
    total,
    completed,
    completionRate,
  });
});

module.exports = router;
