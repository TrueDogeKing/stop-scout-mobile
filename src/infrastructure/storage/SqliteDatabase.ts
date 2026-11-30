import * as SQLite from 'expo-sqlite';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let openingPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Leniwe otwarcie bazy (bez top-level await). Równoległe wywołania
 * dostają tę samą obietnicę, więc schemat tworzy się dokładnie raz.
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  if (!openingPromise) {
    openingPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('stopscout.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY NOT NULL,
          username TEXT UNIQUE NOT NULL,
          passwordHash TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS stops (
          stopId INTEGER PRIMARY KEY NOT NULL,
          stopName TEXT NOT NULL,
          stopDesc TEXT,
          stopLat REAL NOT NULL,
          stopLon REAL NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_stops_coords ON stops (stopLat, stopLon);

        CREATE TABLE IF NOT EXISTS favorites (
          userId TEXT NOT NULL,
          stopId INTEGER NOT NULL,
          stopName TEXT NOT NULL,
          stopLat REAL NOT NULL,
          stopLon REAL NOT NULL,
          notes TEXT,
          PRIMARY KEY (userId, stopId),
          FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
        );
      `);
      dbInstance = db;
      return db;
    })();
    openingPromise.catch(() => {
      openingPromise = null;
    });
  }
  return openingPromise;
}
