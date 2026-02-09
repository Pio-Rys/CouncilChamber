# Database Migration Guide

## Issue

If you're seeing an error like:
```
has no column named reached_consensus
```

This means your database was created before the history feature was added.

## Automatic Fix

The migration system will automatically fix this when you restart the server!

### Steps:

1. **Stop the server** (Ctrl+C if running)

2. **Restart the server**:
   ```bash
   npm run dev
   ```

3. **Check the console** - you should see:
   ```
   Running database migrations...
   Adding reached_consensus column to council_sessions...
   Adding consensus_reason column to council_sessions...
   Adding total_turns column to council_sessions...
   Adding final_response column to council_sessions...
   Creating discussion_messages table...
   Database migrations completed
   Database initialized at ./data/council.db
   ```

4. **Test the app** - History should now work!

## Manual Fix (Alternative)

If automatic migration doesn't work, you can manually update the database:

### Option 1: Delete and Recreate (Loses all data)

```bash
# Stop the server first
rm packages/backend/data/council.db
npm run dev
```

This creates a fresh database with the new schema.

### Option 2: Manual SQL Migration (Preserves data)

1. Install SQLite command-line tool (if not installed):
   ```bash
   # macOS
   brew install sqlite3

   # Ubuntu/Debian
   sudo apt-get install sqlite3
   ```

2. Open the database:
   ```bash
   sqlite3 packages/backend/data/council.db
   ```

3. Run these commands:
   ```sql
   -- Add new columns to council_sessions
   ALTER TABLE council_sessions ADD COLUMN reached_consensus INTEGER DEFAULT 0;
   ALTER TABLE council_sessions ADD COLUMN consensus_reason TEXT;
   ALTER TABLE council_sessions ADD COLUMN total_turns INTEGER DEFAULT 0;
   ALTER TABLE council_sessions ADD COLUMN final_response TEXT;

   -- Create discussion_messages table
   CREATE TABLE IF NOT EXISTS discussion_messages (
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

   -- Create indexes
   CREATE INDEX IF NOT EXISTS idx_discussion_messages_session_id ON discussion_messages(session_id);
   CREATE INDEX IF NOT EXISTS idx_discussion_messages_turn_number ON discussion_messages(session_id, turn_number);

   -- Exit
   .quit
   ```

4. Restart the server:
   ```bash
   npm run dev
   ```

## How It Works

The migration system (`packages/backend/src/db/migrations.ts`):
- Runs automatically on server start
- Checks if each column exists before adding
- Checks if tables exist before creating
- Safe to run multiple times (idempotent)
- Doesn't affect existing data

## Troubleshooting

### Migration not running?

Check that migrations are imported:
```typescript
// packages/backend/src/db/index.ts
import { runMigrations } from './migrations';
```

### Still getting errors?

1. Check server console for migration messages
2. Verify database file location
3. Check file permissions
4. Try the manual SQL migration above

### Need to start fresh?

Delete the database and restart:
```bash
rm packages/backend/data/council.db
npm run dev
```

Note: This deletes all personas, settings, and history!

## Future Migrations

The migration system is designed to handle future schema changes:
1. Add new migration functions to `migrations.ts`
2. Call them from `runMigrations()`
3. Restart server - migrations run automatically

No manual intervention needed for users!

## Database Location

Default: `packages/backend/data/council.db`

Change via `.env`:
```env
DATABASE_PATH=./path/to/your/council.db
```

## Support

If issues persist:
1. Check server logs for errors
2. Verify SQLite version: `sqlite3 --version`
3. Check file permissions on database directory
4. Open GitHub issue with error details
