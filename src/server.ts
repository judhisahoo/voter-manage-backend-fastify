import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import dotenv from 'dotenv';
import { connectDB } from './config/database';
import { swaggerOptions, swaggerUiOptions } from './config/swagger';
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import voterRoutes from './routes/voter';
import { authenticate, authorize } from './middleware/auth';

dotenv.config();

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: process.env.NODE_ENV !== 'production' ? {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard'
      }
    } : undefined
  }
});

await fastify.register(cors, {
  origin: true,
  credentials: true
});

await fastify.register(swagger as any, swaggerOptions as any);
await fastify.register(swaggerUi as any, swaggerUiOptions as any);

if (swaggerOptions && (swaggerOptions as any).openapi && (swaggerOptions as any).openapi.components && (swaggerOptions as any).openapi.components.schemas) {
  const components = (swaggerOptions as any).openapi.components.schemas;
  for (const [name, schema] of Object.entries(components)) {
    try {
      fastify.addSchema(Object.assign({ $id: name }, schema));
    } catch (err: any) {
      fastify.log.warn(`Failed to add schema ${name}: ${err.message}`);
    }
  }
}

await fastify.register(jwt as any, {
  secret: process.env.JWT_SECRET || 'your-secret-key'
});

(fastify as any).decorate('authenticate', authenticate);
(fastify as any).decorate('authorize', authorize);

await connectDB();

fastify.get('/', {
  schema: {
    description: 'Health check endpoint',
    tags: ['Health'],
    response: {
      200: {
        description: 'API is running',
        type: 'object',
        properties: {
          status: { type: 'string' },
          message: { type: 'string' },
          version: { type: 'string' }
        }
      }
    }
  }
}, async (request, reply) => {
  return {
    status: 'ok',
    message: 'Voter Management API',
    version: '1.0.0'
  };
});

await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(userRoutes, { prefix: '/api' });
await fastify.register(voterRoutes, { prefix: '/api' });

fastify.setErrorHandler((error: any, request: any, reply: any) => {
  fastify.log.error(error);

  if (error.validation) {
    reply.code(400).send({
      error: 'Validation Error',
      details: error.validation
    });
    return;
  }

  reply.code(error.statusCode || 500).send({
    error: error.message || 'Internal Server Error'
  });
});

const start = async () => {
  try {
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server is running on port ${port}`);
    console.log(`Swagger documentation available at http://localhost:${port}/documentation`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
