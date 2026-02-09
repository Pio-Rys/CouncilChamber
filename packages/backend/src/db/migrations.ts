import type Database from 'better-sqlite3';

/**
 * Run database migrations to add new columns to existing tables
 */
export function runMigrations(db: Database.Database): void {
  console.log('Running database migrations...');

  // Check and add new columns to council_sessions table
  migrateCouncilSessions(db);

  // Create discussion_messages table if it doesn't exist
  createDiscussionMessagesTable(db);

  console.log('Database migrations completed');
}

function migrateCouncilSessions(db: Database.Database): void {
  const tableInfo = db.pragma('table_info(council_sessions)');
  const columns = tableInfo.map((col: any) => col.name);

  // Add reached_consensus column if it doesn't exist
  if (!columns.includes('reached_consensus')) {
    console.log('Adding reached_consensus column to council_sessions...');
    db.exec(`
      ALTER TABLE council_sessions
      ADD COLUMN reached_consensus INTEGER DEFAULT 0;
    `);
  }

  // Add consensus_reason column if it doesn't exist
  if (!columns.includes('consensus_reason')) {
    console.log('Adding consensus_reason column to council_sessions...');
    db.exec(`
      ALTER TABLE council_sessions
      ADD COLUMN consensus_reason TEXT;
    `);
  }

  // Add total_turns column if it doesn't exist
  if (!columns.includes('total_turns')) {
    console.log('Adding total_turns column to council_sessions...');
    db.exec(`
      ALTER TABLE council_sessions
      ADD COLUMN total_turns INTEGER DEFAULT 0;
    `);
  }

  // Add final_response column if it doesn't exist
  if (!columns.includes('final_response')) {
    console.log('Adding final_response column to council_sessions...');
    db.exec(`
      ALTER TABLE council_sessions
      ADD COLUMN final_response TEXT;
    `);
  }
}

function createDiscussionMessagesTable(db: Database.Database): void {
  // Check if table exists
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='discussion_messages'"
    )
    .all();

  if (tables.length === 0) {
    console.log('Creating discussion_messages table...');
    db.exec(`
      CREATE TABLE discussion_messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        persona_id TEXT NOT NULL,
        persona_name TEXT NOT NULL,
        persona_role TEXT NOT NULL,
        message TEXT NOT NULL,
        turn_number INTEGER NOT NULL,
        tokens_used INTEGER,
        timestamp TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES council_sessions(id) ON DELETE CASCADE,
        FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE
      );

      CREATE INDEX idx_discussion_messages_session_id ON discussion_messages(session_id);
      CREATE INDEX idx_discussion_messages_turn_number ON discussion_messages(session_id, turn_number);
    `);
  }
}
