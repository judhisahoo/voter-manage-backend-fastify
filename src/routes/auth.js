import User from '../models/User.js';
import Token from '../models/Token.js';
import emailQueue from '../queues/emailQueue.js';

export default async function authRoutes(fastify, options) {
  // Registration
  fastify.post('/register', {
    schema: {
      description: 'Register a new user',
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['name', 'email', 'password', 'role'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          role: { type: 'string', enum: ['admin', 'support'] }
        }
      },
      response: {
        201: {
          description: 'User registered successfully',
          type: 'object',
          properties: {
            message: { type: 'string' },
            user: { $ref: 'User#' },
            token: { type: 'string' }
          }
        },
        400: { $ref: 'Error#' },
        500: { $ref: 'Error#' }
      }
    }
  }, async (request, reply) => {
    try {
      const { name, email, password, role } = request.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return reply.code(400).send({ error: 'User already exists' });
      }

      const user = new User({ name, email, password, role });
      await user.save();

      const token = fastify.jwt.sign({ id: user._id, email: user.email });

      // Enqueue welcome email job (background)
      try {
        await emailQueue.add('sendWelcome', { email: user.email, name: user.name }, { attempts: 3, backoff: 5000 });
      } catch (qErr) {
        fastify.log.warn('Failed to enqueue welcome email job:', qErr);
      }

      reply.code(201).send({
        message: 'User registered successfully',
        user,
        token
      });
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  });

  // Login
  fastify.post('/login', {
    schema: {
      description: 'Login with email and password',
      tags: ['Authentication'],
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' }
        }
      },
      response: {
        200: {
          description: 'Login successful',
          type: 'object',
          properties: {
            message: { type: 'string' },
            user: { $ref: 'User#' },
            token: { type: 'string' },
            tokenType: { type: 'string' }
          }
        },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' },
        500: { $ref: 'Error#' }
      }
    }
  }, async (request, reply) => {
    try {
      const { email, password } = request.body;

      const user = await User.findOne({ email });
      if (!user) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      if (user.status !== 'active') {
        return reply.code(403).send({ error: 'Account is inactive' });
      }

      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      const token = fastify.jwt.sign({ 
        id: user._id, 
        email: user.email,
        role: user.role 
      });

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);
      
      await Token.create({
        userId: user._id,
        token,
        type: 'access',
        expiresAt
      });

      reply.send({
        message: 'Login successful',
        user,
        token,
        tokenType: 'Bearer'
      });
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  });

  // Logout
  fastify.post('/logout', {
    schema: {
      description: 'Logout and revoke token',
      tags: ['Authentication'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          description: 'Logged out successfully',
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        401: { $ref: 'Error#' },
        500: { $ref: 'Error#' }
      }
    },
    preHandler: [fastify.authenticate]
  }, async (request, reply) => {
    try {
      const authHeader = request.headers.authorization;
      const token = authHeader.split(' ')[1];

      await Token.updateOne(
        { token, userId: request.user.id },
        { isRevoked: true }
      );

      reply.send({ message: 'Logged out successfully' });
    } catch (error) {
      reply.code(500).send({ error: error.message });
    }
  });
}