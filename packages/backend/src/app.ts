import Fastify from 'fastify';
import cors from '@fastify/cors';
import { healthRoutes } from './routes/health';
import { personaRoutes } from './routes/personas';
import { settingsRoutes } from './routes/settings';
import { councilRoutes } from './routes/council';
import { sessionRoutes } from './routes/sessions';

export async function createApp() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // Register CORS
  await fastify.register(cors, {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  // Register routes under /api prefix
  await fastify.register(async (instance) => {
    await healthRoutes(instance);
    await personaRoutes(instance);
    await settingsRoutes(instance);
    await councilRoutes(instance);
    await sessionRoutes(instance);
  }, { prefix: '/api' });

  // Global error handler
  fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);
    reply.code(error.statusCode || 500).send({
      success: false,
      error: error.message || 'Internal Server Error',
    });
  });

  return fastify;
}
