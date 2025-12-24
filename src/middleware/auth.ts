import User from '../models/User';

export const authenticate = async (request: any, reply: any) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
};

export const authorize = (...roles: string[]) => {
  return async (request: any, reply: any) => {
    try {
      const user = await User.findById(request.user.id);

      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      if (!roles.includes((user as any).role)) {
        return reply.code(403).send({ error: 'Forbidden: Insufficient permissions' });
      }

      request.currentUser = user;
    } catch (error) {
      reply.code(500).send({ error: 'Internal server error' });
    }
  };
};
