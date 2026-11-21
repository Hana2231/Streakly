import pg from 'pg';

const { Pool } = pg;

// Hosted databases (Render, Neon, Supabase...) usually need SSL: set DATABASE_SSL=true
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// Creates the tables on first run.
// There is no users table: Clerk stores users, and we keep only their Clerk id.
export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS habits (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS habits_user_id_idx ON habits (user_id);

    CREATE TABLE IF NOT EXISTS logs (
      id SERIAL PRIMARY KEY,
      habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      UNIQUE (habit_id, date)
    );
  `);
}

export default pool;
