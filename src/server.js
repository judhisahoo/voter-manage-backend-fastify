import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import dotenv from 'dotenv';
import { connectDB } from './config/database.js';
import { swaggerOptions, swaggerUiOptions } from './config/swagger.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import voterRoutes from './routes/voter.js';
import { authenticate, authorize } from './middleware/auth.js';

// Load environment variables
dotenv.config();

// Create Fastify instance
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

// Register CORS
await fastify.register(cors, {
  origin: true,
  credentials: true
});

// Register Swagger
await fastify.register(swagger, swaggerOptions);
await fastify.register(swaggerUi, swaggerUiOptions);

// Register Swagger component schemas with Fastify so AJV can resolve $ref
if (swaggerOptions && swaggerOptions.openapi && swaggerOptions.openapi.components && swaggerOptions.openapi.components.schemas) {
  const components = swaggerOptions.openapi.components.schemas;
  for (const [name, schema] of Object.entries(components)) {
    try {
      fastify.addSchema(Object.assign({ $id: name }, schema));
    } catch (err) {
      fastify.log.warn(`Failed to add schema ${name}: ${err.message}`);
    }
  }
}

// Register JWT
await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'your-secret-key'
});

// Decorate fastify with authentication methods
fastify.decorate('authenticate', authenticate);
fastify.decorate('authorize', authorize);

// Connect to MongoDB
await connectDB();

// Health check route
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

// Register routes
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(userRoutes, { prefix: '/api' });
await fastify.register(voterRoutes, { prefix: '/api' });

// Error handler
fastify.setErrorHandler((error, request, reply) => {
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

// Start server
const start = async () => {
  try {
    const port = process.env.PORT || 4000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server is running on port ${port}`);
    console.log(`Swagger documentation available at http://localhost:${port}/documentation`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();