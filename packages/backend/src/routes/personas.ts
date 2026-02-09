import type { FastifyInstance } from 'fastify';
import * as personaService from '../services/persona';
import type { CreatePersonaInput, UpdatePersonaInput } from '@ai-council/shared';

export async function personaRoutes(fastify: FastifyInstance) {
  // Get all personas
  fastify.get('/personas', async (request, reply) => {
    try {
      const personas = personaService.getAllPersonas();
      return { success: true, data: personas };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Get single persona
  fastify.get<{ Params: { id: string } }>('/personas/:id', async (request, reply) => {
    try {
      const persona = personaService.getPersonaById(request.params.id);
      if (!persona) {
        reply.code(404);
        return { success: false, error: 'Persona not found' };
      }
      return { success: true, data: persona };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Create persona
  fastify.post<{ Body: CreatePersonaInput }>('/personas', {
    schema: {
      body: {
        type: 'object',
        required: ['name', 'role', 'systemPrompt', 'model', 'temperature'],
        properties: {
          name: { type: 'string', minLength: 1 },
          role: { type: 'string', minLength: 1 },
          systemPrompt: { type: 'string', minLength: 1 },
          model: { type: 'string' },
          temperature: { type: 'number', minimum: 0, maximum: 1 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      const persona = personaService.createPersona(request.body);
      reply.code(201);
      return { success: true, data: persona };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Update persona
  fastify.put<{ Params: { id: string }; Body: UpdatePersonaInput }>('/personas/:id', async (request, reply) => {
    try {
      const persona = personaService.updatePersona(request.params.id, request.body);
      if (!persona) {
        reply.code(404);
        return { success: false, error: 'Persona not found' };
      }
      return { success: true, data: persona };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Delete persona
  fastify.delete<{ Params: { id: string } }>('/personas/:id', async (request, reply) => {
    try {
      const deleted = personaService.deletePersona(request.params.id);
      if (!deleted) {
        reply.code(404);
        return { success: false, error: 'Persona not found' };
      }
      return { success: true, data: { deleted: true } };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });
}
