import type { FastifyInstance } from 'fastify';
import type { CouncilQuestion } from '@ai-council/shared';
import { askCouncil } from '../services/council';
import { askDeliberativeCouncil } from '../services/deliberative-council';

export async function councilRoutes(fastify: FastifyInstance) {
  // Ask the council a question (original parallel mode)
  fastify.post<{ Body: CouncilQuestion }>('/council/ask', {
    schema: {
      body: {
        type: 'object',
        required: ['question'],
        properties: {
          question: { type: 'string', minLength: 1 },
          personaIds: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const session = await askCouncil(request.body);
      return { success: true, data: session };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Ask the deliberative council (new conversational mode)
  fastify.post<{ Body: CouncilQuestion }>('/council/deliberate', {
    schema: {
      body: {
        type: 'object',
        required: ['question'],
        properties: {
          question: { type: 'string', minLength: 1 },
          personaIds: {
            type: 'array',
            items: { type: 'string' },
          },
          maxTurnsPerPersona: { type: 'number', minimum: 1, maximum: 5 },
          maxTotalTurns: { type: 'number', minimum: 2, maximum: 20 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const session = await askDeliberativeCouncil(request.body);
      return { success: true, data: session };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });
}
