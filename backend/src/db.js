const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'tasks.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    author TEXT NOT NULL,
    assignee TEXT NOT NULL,
    deadline TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'medium',
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    author TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    field TEXT NOT NULL,
    old_value TEXT,
    new_value TEXT,
    changed_by TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Seed sample data if empty
const count = db.prepare('SELECT COUNT(*) as c FROM tasks').get();
if (count.c === 0) {
  const now = new Date();
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
  const nextWeek = new Date(now); nextWeek.setDate(now.getDate() + 7);
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  const lastWeek = new Date(now); lastWeek.setDate(now.getDate() - 5);

  const fmt = (d) => d.toISOString().slice(0, 10);

  const insert = db.prepare(`
    INSERT INTO tasks (title, description, author, assignee, deadline, priority, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insert.run('Подготовить ежеквартальный отчёт', 'Собрать данные по всем отделам, оформить в виде презентации', 'Иванов И.И.', 'Петров А.В.', fmt(nextWeek), 'high', 'in_progress');
  insert.run('Обновить сайт компании', 'Актуализировать контакты и новостной раздел', 'Иванов И.И.', 'Сидорова М.К.', fmt(tomorrow), 'medium', 'new');
  insert.run('Провести инвентаризацию оборудования', 'Проверить наличие и состояние техники в офисе', 'Смирнов В.Г.', 'Козлов Д.Е.', fmt(yesterday), 'low', 'overdue');
  insert.run('Закупить канцелярские товары', 'По заявкам от отделов за апрель', 'Смирнов В.Г.', 'Новикова Е.П.', fmt(lastWeek), 'low', 'completed');
  insert.run('Разработать регламент работы с клиентами', 'На основе лучших практик и обратной связи', 'Иванов И.И.', 'Петров А.В.', fmt(nextWeek), 'critical', 'new');
}

module.exports = db;
