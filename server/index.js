import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { clerkMiddleware } from '@clerk/express';
import pool, { initDb } from './db.js';
import { requireAuth } from './auth.js';
//stop early if a required environment variable is missing
for (const key of ['CLERK_PUBLISHABLE_KEY', 'CLERK_SECRET_KEY', 'DATABASE_URL']) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const app = express();
//only allow requests from our frontend 
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(clerkMiddleware());
app.use(express.json());
app.get('/health', (req, res) => res.json({ ok: true }));

//Express4 doesn't catch errors from async handlers, so we wrap them
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
//validates YYYY-MM-DD strings
function isValidDate(s) {
  return (
    typeof s === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(Date.parse(s + 'T00:00:00Z')) &&
    new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s
  );
}

function parseId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function shiftDay(date, delta) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

//Counts consecutive days ending today(or yesterday if today isn't done yet)
function calcStreak(doneDates, today) {
  let day = doneDates.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (doneDates.has(day)) {
    count++;
    day = shiftDay(day, -1);
  }
  return count;
}

//The client sends its own local date, so streaks respect the user's timezone
app.get(
  '/api/habits',
  requireAuth,
  wrap(async (req, res) => {
    const today = req.query.today;
    if (!isValidDate(today)) return res.status(400).json({ error: 'today=YYYY-MM-DD is required' });

    const habits = (
      await pool.query('SELECT id, name FROM habits WHERE user_id = $1 ORDER BY id', [req.userId])
    ).rows;

    //One query for all logs
    const logs = (
      await pool.query(
        `SELECT l.habit_id, l.date::text AS date
         FROM logs l JOIN habits h ON h.id = l.habit_id
         WHERE h.user_id = $1`,
        [req.userId]
      )
    ).rows;

    const byHabit = new Map();
    for (const l of logs) {
      if (!byHabit.has(l.habit_id)) byHabit.set(l.habit_id, new Set());
      byHabit.get(l.habit_id).add(l.date);
    }

    const result = habits.map((h) => {
      const done = byHabit.get(h.id) || new Set();
      const last7 = Array.from({ length: 7 }, (_, i) => {
        const date = shiftDay(today, i - 6);
        return { date, done: done.has(date) };
      });
      return {
        ...h,
        streak: calcStreak(done, today),
        doneToday: done.has(today),
        total: done.size,
        last7,
      };
    });

    res.json(result);
  })
);

app.post(
  '/api/habits',
  requireAuth,
  wrap(async (req, res) => {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Habit name is required' });
    if (name.length > 60) return res.status(400).json({ error: 'Habit name is too long' });

    const { rows } = await pool.query(
      'INSERT INTO habits (user_id, name) VALUES ($1, $2) RETURNING id',
      [req.userId, name]
    );
    res.status(201).json({ id: rows[0].id, name });
  })
);

app.delete(
  '/api/habits/:id',
  requireAuth,
  wrap(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Invalid habit id' });

    const result = await pool.query('DELETE FROM habits WHERE id = $1 AND user_id = $2', [id, req.userId]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Habit not found' });
    res.json({ ok: true });
  })
);

//Mark done / undo for a given day
app.post(
  '/api/habits/:id/toggle',
  requireAuth,
  wrap(async (req, res) => {
    const id = parseId(req.params.id);
    const { date } = req.body;
    if (!id) return res.status(400).json({ error: 'Invalid habit id' });
    if (!isValidDate(date)) return res.status(400).json({ error: 'date=YYYY-MM-DD is required' });
    //make sure the habit belongs to the user
    const habit = await pool.query('SELECT id FROM habits WHERE id = $1 AND user_id = $2', [id, req.userId]);
    if (!habit.rows.length) return res.status(404).json({ error: 'Habit not found' });
    //if a log exits, remove it; otherwise add one, add one
    const removed = await pool.query('DELETE FROM logs WHERE habit_id = $1 AND date = $2', [id, date]);
    if (removed.rowCount === 0) {
      await pool.query('INSERT INTO logs (habit_id, date) VALUES ($1, $2) ON CONFLICT DO NOTHING', [id, date]);
    }
    res.json({ done: removed.rowCount === 0 });
  })
);

//errors
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

//start
const PORT = process.env.PORT || 4000;

try {
  await initDb();
  app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
} catch (err) {
  console.error('Could not connect to PostgreSQL. Check DATABASE_URL in your .env file.');
  console.error(err.message);
  process.exit(1);
}
