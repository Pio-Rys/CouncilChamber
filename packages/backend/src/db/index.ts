import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';
import { mkdirSync } from 'fs';
import { runMigrations } from './migrations';

let db: Database.Database | null = null;

export function initDatabase(dbPath: string): Database.Database {
  // Ensure directory exists
  const dbDir = join(dbPath, '..');
  mkdirSync(dbDir, { recursive: true });

  // Open database
  db = new Database(dbPath);

  // Enable foreign keys
  db.pragma('foreign_keys = ON');

  // Read and execute schema
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf8');
  db.exec(schema);

  // Run migrations for existing databases
  runMigrations(db);

  console.log(`Database initialized at ${dbPath}`);

  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
