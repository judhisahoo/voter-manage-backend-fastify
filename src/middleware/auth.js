import User from '../models/User.js';

export const authenticate = async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
};

export const authorize = (...roles) => {
  return async (request, reply) => {
    try {
      const user = await User.findById(request.user.id);
      
      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }
      
      if (!roles.includes(user.role)) {
        return reply.code(403).send({ error: 'Forbidden: Insufficient permissions' });
      }
      
      request.currentUser = user;
    } catch (error) {
      reply.code(500).send({ error: 'Internal server error' });
    }
  };
};
