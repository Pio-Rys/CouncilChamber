import { v4 as uuidv4 } from 'uuid';
import type { CouncilSession, DiscussionMessage } from '@ai-council/shared';
import { getDatabase } from '../db';

export function saveSession(session: CouncilSession): void {
  const db = getDatabase();

  try {
    // Start transaction
    const insert = db.transaction(() => {
      // Insert session
      db.prepare(
        `INSERT INTO council_sessions
        (id, question, created_at, total_tokens, reached_consensus, consensus_reason, total_turns, final_response)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        session.id,
        session.question,
        session.createdAt,
        session.totalTokens || 0,
        session.deliberation?.reachedConsensus ? 1 : 0,
        session.deliberation?.consensusReason || null,
        session.deliberation?.totalTurns || 0,
        session.finalResponse || null
      );

      // Insert discussion messages if deliberation exists
      if (session.deliberation?.discussion) {
        const insertMessage = db.prepare(
          `INSERT INTO discussion_messages
          (id, session_id, persona_id, persona_name, persona_role, message, turn_number, tokens_used, timestamp)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );

        for (const msg of session.deliberation.discussion) {
          insertMessage.run(
            uuidv4(),
            session.id,
            msg.personaId,
            msg.personaName,
            msg.personaRole,
            msg.message,
            msg.turnNumber,
            msg.tokensUsed || 0,
            msg.timestamp
          );
        }
      }

      // Insert legacy responses if they exist
      if (session.responses && session.responses.length > 0) {
        const insertResponse = db.prepare(
          `INSERT INTO council_responses
          (id, session_id, persona_id, persona_name, persona_role, response, model, tokens_used, error)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );

        for (const resp of session.responses) {
          insertResponse.run(
            uuidv4(),
            session.id,
            resp.personaId,
            resp.personaName,
            resp.personaRole,
            resp.response,
            resp.model,
            resp.tokensUsed || 0,
            resp.error || null
          );
        }
      }
    });

    insert();
  } catch (error: any) {
    console.error('Error saving session to database:', error);
    throw error;
  }
}

export function getAllSessions(): Array<{
  id: string;
  question: string;
  createdAt: string;
  totalTokens: number;
  reachedConsensus: boolean;
  totalTurns: number;
  hasDeliberation: boolean;
}> {
  const db = getDatabase();

  const sessions = db
    .prepare(
      `SELECT
        id,
        question,
        created_at as createdAt,
        total_tokens as totalTokens,
        reached_consensus as reachedConsensus,
        total_turns as totalTurns,
        final_response as finalResponse
      FROM council_sessions
      ORDER BY created_at DESC`
    )
    .all() as any[];

  return sessions.map((s) => ({
    id: s.id,
    question: s.question,
    createdAt: s.createdAt,
    totalTokens: s.totalTokens || 0,
    reachedConsensus: Boolean(s.reachedConsensus),
    totalTurns: s.totalTurns || 0,
    hasDeliberation: s.totalTurns > 0 || Boolean(s.finalResponse),
  }));
}

export function getSessionById(id: string): CouncilSession | null {
  const db = getDatabase();

  // Get session
  const session = db
    .prepare(
      `SELECT
        id,
        question,
        created_at as createdAt,
        total_tokens as totalTokens,
        reached_consensus as reachedConsensus,
        consensus_reason as consensusReason,
        total_turns as totalTurns,
        final_response as finalResponse
      FROM council_sessions
      WHERE id = ?`
    )
    .get(id) as any;

  if (!session) {
    return null;
  }

  // Get discussion messages
  const messages = db
    .prepare(
      `SELECT
        persona_id as personaId,
        persona_name as personaName,
        persona_role as personaRole,
        message,
        turn_number as turnNumber,
        tokens_used as tokensUsed,
        timestamp
      FROM discussion_messages
      WHERE session_id = ?
      ORDER BY turn_number ASC`
    )
    .all(id) as DiscussionMessage[];

  // Get legacy responses
  const responses = db
    .prepare(
      `SELECT
        persona_id as personaId,
        persona_name as personaName,
        persona_role as personaRole,
        response,
        model,
        tokens_used as tokensUsed,
        error
      FROM council_responses
      WHERE session_id = ?`
    )
    .all(id) as any[];

  const councilSession: CouncilSession = {
    id: session.id,
    question: session.question,
    createdAt: session.createdAt,
    totalTokens: session.totalTokens,
    responses: responses,
  };

  // Add deliberation if exists
  if (messages.length > 0) {
    councilSession.deliberation = {
      discussion: messages,
      reachedConsensus: Boolean(session.reachedConsensus),
      consensusReason: session.consensusReason,
      totalTurns: session.totalTurns,
    };
    councilSession.finalResponse = session.finalResponse;
  }

  return councilSession;
}

export function deleteSession(id: string): boolean {
  const db = getDatabase();

  try {
    const result = db
      .prepare('DELETE FROM council_sessions WHERE id = ?')
      .run(id);

    return result.changes > 0;
  } catch (error: any) {
    console.error('Error deleting session:', error);
    throw error;
  }
}

export function deleteAllSessions(): number {
  const db = getDatabase();

  try {
    const result = db.prepare('DELETE FROM council_sessions').run();
    return result.changes;
  } catch (error: any) {
    console.error('Error deleting all sessions:', error);
    throw error;
  }
}
