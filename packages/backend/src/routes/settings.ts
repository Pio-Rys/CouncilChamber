import type { FastifyInstance } from 'fastify';
import * as settingsService from '../services/settings';

export async function settingsRoutes(fastify: FastifyInstance) {
  // Get settings (with masked API key)
  fastify.get('/settings', async (request, reply) => {
    try {
      const apiKey = settingsService.getApiKey();
      return {
        success: true,
        data: {
          apiKey: apiKey ? maskApiKey(apiKey) : null,
          hasApiKey: !!apiKey,
        },
      };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Update API key
  fastify.put<{ Body: { apiKey: string } }>('/settings/api-key', {
    schema: {
      body: {
        type: 'object',
        required: ['apiKey'],
        properties: {
          apiKey: { type: 'string', minLength: 1 },
        },
      },
    },
  }, async (request, reply) => {
    try {
      settingsService.setApiKey(request.body.apiKey);
      return { success: true, data: { updated: true } };
    } catch (error: any) {
      reply.code(500);
      return { success: false, error: error.message };
    }
  });

  // Test API key
  fastify.post<{ Body: { apiKey?: string } }>('/settings/test-api-key', async (request, reply) => {
    try {
      const apiKey = request.body.apiKey || settingsService.getApiKey();

      if (!apiKey) {
        reply.code(400);
        return { success: false, error: 'No API key provided' };
      }

      // Import Anthropic here to test the key
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      const anthropic = new Anthropic({ apiKey });

      // Make a minimal API call to test the key
      await anthropic.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      });

      return { success: true, data: { valid: true } };
    } catch (error: any) {
      reply.code(400);
      return { success: false, error: 'Invalid API key' };
    }
  });
}

function maskApiKey(apiKey: string): string {
  if (apiKey.length <= 8) return '***';
  return apiKey.slice(0, 4) + '...' + apiKey.slice(-4);
}
