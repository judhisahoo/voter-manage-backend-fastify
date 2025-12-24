import Voter from '../models/Voter';

export default async function voterRoutes(fastify: any, options: any) {
  fastify.get('/voters', {
    schema: {
      description: 'Get all voters with filtering, sorting, and pagination',
      tags: ['Voters'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
          gender: { type: 'string', enum: ['Male', 'Female', 'Other'] },
          name: { type: 'string' },
          age: { type: 'string' },
          status: { type: 'string', enum: ['VALID', 'INVALID', 'PENDING'] },
          sortBy: { type: 'string', default: 'createdAt' },
          sortOrder: { type: 'string', enum: ['asc', 'desc'], default: 'desc' }
        }
      },
      response: {
        200: {
          description: 'List of voters with pagination',
          type: 'object',
          properties: {
            voters: {
              type: 'array',
              items: { $ref: 'Voter#' }
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                pages: { type: 'integer' }
              }
            }
          }
        },
        401: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate]
  }, async (request: any, reply: any) => {
    try {
      const {
        page = 1,
        limit = 10,
        gender,
        name,
        age,
        status,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = request.query;

      const filter: any = {};
      if (gender) filter.gender = gender;
      if (name) filter.name = { $regex: name, $options: 'i' };
      if (age) filter.age = age;
      if (status) filter.status = status;

      const skip = (page - 1) * limit;
      const sort: any = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

      const voters = await Voter.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));

      const total = await Voter.countDocuments(filter);

      reply.send({
        voters,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.get('/voters/:id', {
    schema: {
      description: 'Get single voter by ID',
      tags: ['Voters'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        }
      },
      response: {
        200: {
          description: 'Voter details',
          type: 'object',
          properties: {
            voter: { $ref: 'Voter#' }
          }
        },
        401: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate]
  }, async (request: any, reply: any) => {
    try {
      const { id } = request.params;
      const voter = await Voter.findById(id);

      if (!voter) {
        return reply.code(404).send({ error: 'Voter not found' });
      }

      reply.send({ voter });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.post('/voters', {
    schema: {
      description: 'Create new voter (Admin & Support)',
      tags: ['Voters'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['epic_no', 'name', 'age', 'gender'],
        properties: {
          epic_no: { type: 'string' },
          status: { type: 'string', enum: ['VALID', 'INVALID', 'PENDING'], default: 'VALID' },
          name: { type: 'string' },
          name_in_regional_lang: { type: 'string' },
          age: { type: 'string' },
          relation_type: { type: 'string' },
          relation_name: { type: 'string' },
          relation_name_in_regional_lang: { type: 'string' },
          father_name: { type: 'string' },
          gender: { type: 'string', enum: ['Male', 'Female', 'Other'] },
          state: { type: 'string' },
          district: { type: 'string' },
          city: { type: 'string' },
          pincode: { type: 'string' },
          country: { type: 'string' },
          address_line: { type: 'string' },
          assembly_constituency_number: { type: 'string' },
          assembly_constituency: { type: 'string' },
          parliamentary_constituency_number: { type: 'string' },
          parliamentary_constituency: { type: 'string' },
          part_number: { type: 'string' },
          part_name: { type: 'string' },
          serial_number: { type: 'string' },
          polling_station: { type: 'string' },
          address: { type: 'string' },
          photo: { type: 'string' },
          responseType: { type: 'number' }
        }
      },
      response: {
        201: {
          description: 'Voter created successfully',
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Voter created successfully' },
            voter: { $ref: 'Voter#' }
          }
        },
        400: { $ref: 'Error#' },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate, (fastify as any).authorize('admin', 'support')]
  }, async (request: any, reply: any) => {
    try {
      const voterData = request.body;

      const existingVoter = await Voter.findOne({ epic_no: voterData.epic_no });
      if (existingVoter) {
        return reply.code(400).send({ error: 'Voter with this EPIC number already exists' });
      }

      const voter = new Voter(voterData);
      await voter.save();

      reply.code(201).send({
        message: 'Voter created successfully',
        voter
      });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.patch('/voters/:id/status', {
    schema: {
      description: 'Update voter status (Admin & Support)',
      tags: ['Voters'],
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
          status: { type: 'string', enum: ['VALID', 'INVALID', 'PENDING'] }
        }
      },
      response: {
        200: {
          description: 'Voter status updated',
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Voter status updated successfully' },
            voter: { $ref: 'Voter#' }
          }
        },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate, (fastify as any).authorize('admin', 'support')]
  }, async (request: any, reply: any) => {
    try {
      const { id } = request.params;
      const { status } = request.body;

      const voter = await Voter.findByIdAndUpdate(
        id,
        { status },
        { new: true, runValidators: true }
      );

      if (!voter) {
        return reply.code(404).send({ error: 'Voter not found' });
      }

      reply.send({
        message: 'Voter status updated successfully',
        voter
      });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.patch('/voters/:id', {
    schema: {
      description: 'Update voter details (Admin & Support)',
      tags: ['Voters'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        }
      },
      body: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          age: { type: 'string' },
          address: { type: 'string' },
          phone: { type: 'string' }
        }
      },
      response: {
        200: {
          description: 'Voter updated',
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Voter updated successfully' },
            voter: { $ref: 'Voter#' }
          }
        },
        401: { $ref: 'Error#' },
        403: { $ref: 'Error#' },
        404: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate, (fastify as any).authorize('admin', 'support')]
  }, async (request: any, reply: any) => {
    try {
      const { id } = request.params;
      const updateData: any = request.body;

      delete updateData.epic_no;

      const voter = await Voter.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      if (!voter) {
        return reply.code(404).send({ error: 'Voter not found' });
      }

      reply.send({
        message: 'Voter updated successfully',
        voter
      });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.delete('/voters/:id', {
    schema: {
      description: 'Delete voter (Admin only)',
      tags: ['Voters'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string' }
        }
      },
      response: {
        200: {
          description: 'Voter deleted',
          type: 'object',
          properties: {
            message: { type: 'string' }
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

      const voter = await Voter.findByIdAndDelete(id);

      if (!voter) {
        return reply.code(404).send({ error: 'Voter not found' });
      }

      reply.send({ message: 'Voter deleted successfully' });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });

  fastify.get('/voters/stats/summary', {
    schema: {
      description: 'Get voter statistics',
      tags: ['Voters'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          description: 'Voter statistics',
          type: 'object',
          properties: {
            total: { type: 'number', example: 1500 },
            byGender: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  _id: { type: 'string', example: 'Male' },
                  count: { type: 'number', example: 800 }
                }
              }
            },
            byStatus: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  _id: { type: 'string', example: 'VALID' },
                  count: { type: 'number', example: 1400 }
                }
              }
            }
          }
        },
        401: { $ref: 'Error#' }
      }
    },
    preHandler: [(fastify as any).authenticate]
  }, async (request: any, reply: any) => {
    try {
      const total = await Voter.countDocuments();
      const byGender = await Voter.aggregate([
        { $group: { _id: '$gender', count: { $sum: 1 } } }
      ]);
      const byStatus = await Voter.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      reply.send({
        total,
        byGender,
        byStatus
      });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  });
}
