import type { FastifyInstance } from 'fastify';
import {
  getAllSessions,
  getSessionById,
  deleteSession,
  deleteAllSessions,
} from '../services/session-history';

export async function sessionRoutes(fastify: FastifyInstance) {
  // Get all sessions (history list)
  fastify.get('/sessions', async (request, reply) => {
    try {
      const sessions = getAllSessions();
      return { success: true, data: sessions };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Get specific session by ID
  fastify.get<{ Params: { id: string } }>('/sessions/:id', async (request, reply) => {
    try {
      const session = getSessionById(request.params.id);
      if (!session) {
        reply.code(404);
        return { success: false, error: 'Session not found' };
      }
      return { success: true, data: session };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Delete specific session
  fastify.delete<{ Params: { id: string } }>('/sessions/:id', async (request, reply) => {
    try {
      const deleted = deleteSession(request.params.id);
      if (!deleted) {
        reply.code(404);
        return { success: false, error: 'Session not found' };
      }
      return { success: true, data: { deleted: true } };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Delete all sessions
  fastify.delete('/sessions', async (request, reply) => {
    try {
      const count = deleteAllSessions();
      return { success: true, data: { deletedCount: count } };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });
}
