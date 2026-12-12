import Database from 'better-sqlite3';

export type Db = Database.Database;

/** Opens a SQLite database and makes sure the schema exists. */
export function createDb(filename = 'event-booking.db'): Db {
  const db = new Database(filename);
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    );
  `);
  return db;
}