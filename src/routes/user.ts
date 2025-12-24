import User from '../models/User';
import bcrypt from 'bcrypt';

export default async function userRoutes(fastify: any, options: any) {
  fastify.get('/profile', {
    schema: {
      description: 'Get current user profile',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          description: 'User profile',
          type: 'object',
          properties: {
            user: { $ref: 'User#' }
          }
        },
        401: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate]
  }, async (request: any, reply: any) => {
    try {
      const user = await User.findById(request.user.id);
      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }
      reply.send({ user });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.patch('/profile', {
    schema: {
      description: 'Update current user profile',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' }
        }
      },
      response: {
        200: {
          description: 'Profile updated successfully',
          type: 'object',
          properties: {
            message: { type: 'string' },
            user: { $ref: 'User#' }
          }
        },
        400: { $ref: 'Error#' },
        401: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate]
  }, async (request: any, reply: any) => {
    try {
      const { name, email } = request.body;
      const updateData: any = {};

      if (name) updateData.name = name;
      if (email) {
        const existingUser = await User.findOne({ 
          email, 
          _id: { $ne: request.user.id } 
        });
        if (existingUser) {
          return reply.code(400).send({ error: 'Email already in use' });
        }
        updateData.email = email;
      }

      const user = await User.findByIdAndUpdate(
        request.user.id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      reply.send({ message: 'Profile updated successfully', user });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.patch('/change-password', {
    schema: {
      description: 'Change user password',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['currentPassword', 'newPassword'],
        properties: {
          currentPassword: { type: 'string' },
          newPassword: { type: 'string', minLength: 6 }
        }
      },
      response: {
        200: {
          description: 'Password changed successfully',
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        401: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate]
  }, async (request: any, reply: any) => {
    try {
      const { currentPassword, newPassword } = request.body;

      const user = await User.findById(request.user.id);
      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      const isPasswordValid = await (user as any).comparePassword(currentPassword);
      if (!isPasswordValid) {
        return reply.code(401).send({ error: 'Current password is incorrect' });
      }

      user.password = newPassword;
      await user.save();

      reply.send({ message: 'Password changed successfully' });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.get('/users', {
    schema: {
      description: 'Get all users (Admin only)',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          description: 'List of users',
          type: 'object',
          properties: {
            users: {
              type: 'array',
              items: { $ref: 'User#' }
            },
            count: { type: 'number' }
          }
        },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate, (fastify as any).authorize('admin')]
  }, async (request: any, reply: any) => {
    try {
      const users = await User.find().select('-password');
      reply.send({ users, count: users.length });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.patch('/users/:id/status', {
    schema: {
      description: 'Change user status (Admin only)',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        }
      },
      body: {
        type: 'object',
        required: ['status'],
        properties: {
          status: { type: 'string', enum: ['active', 'inactive'] }
        }
      },
      response: {
        200: {
          description: 'User status updated',
          type: 'object',
          properties: {
            message: { type: 'string' },
            user: { $ref: 'User#' }
          }
        },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate, (fastify as any).authorize('admin')]
  }, async (request: any, reply: any) => {
    try {
      const { id } = request.params;
      const { status } = request.body;

      const user = await User.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      reply.send({ message: 'User status updated successfully', user });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.delete('/users/:id', {
    schema: {
      description: 'Delete user (Admin only)',
      tags: ['Users'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        }
      },
      response: {
        200: {
          description: 'User deleted',
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        400: { $ref: 'Error#' },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate, (fastify as any).authorize('admin')]
  }, async (request: any, reply: any) => {
    try {
      const { id } = request.params;

      if (id === request.user.id) {
        return reply.code(400).send({ error: 'Cannot delete your own account' });
      }

      const user = await User.findByIdAndDelete(id);

      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      reply.send({ message: 'User deleted successfully' });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });
}
