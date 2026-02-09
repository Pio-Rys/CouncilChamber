-- Personas table
CREATE TABLE IF NOT EXISTS personas (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  system_prompt TEXT NOT NULL,
  model TEXT NOT NULL,
  temperature REAL NOT NULL CHECK(temperature >= 0 AND temperature <= 1),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Council sessions table (for history)
CREATE TABLE IF NOT EXISTS council_sessions (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  created_at TEXT NOT NULL,
  total_tokens INTEGER,
  reached_consensus INTEGER DEFAULT 0,
  consensus_reason TEXT,
  total_turns INTEGER DEFAULT 0,
  final_response TEXT
);

-- Council responses table (legacy parallel responses)
CREATE TABLE IF NOT EXISTS council_responses (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  persona_id TEXT NOT NULL,
  persona_name TEXT NOT NULL,
  persona_role TEXT NOT NULL,
  response TEXT NOT NULL,
  model TEXT NOT NULL,
  tokens_used INTEGER,
  error TEXT,
  FOREIGN KEY (session_id) REFERENCES council_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE CASCADE
);

-- Discussion messages table (for deliberative sessions)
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

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_personas_created_at ON personas(created_at);
CREATE INDEX IF NOT EXISTS idx_council_sessions_created_at ON council_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_council_responses_session_id ON council_responses(session_id);
CREATE INDEX IF NOT EXISTS idx_council_responses_persona_id ON council_responses(persona_id);
CREATE INDEX IF NOT EXISTS idx_discussion_messages_session_id ON discussion_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_discussion_messages_turn_number ON discussion_messages(session_id, turn_number);
