export const swaggerOptions: any = {
  openapi: {
    openapi: '3.0.0',
    info: {
      title: 'Voter Management FASTIFY API',
      description: 'REST API for managing voters and users with authentication',
      version: '1.0.0',
      contact: {
        name: 'API Support',
        email: 'support@voterapi.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Development server'
      },
      {
        url: 'https://api.yourproduction.com',
        description: 'Production server'
      }
    ],
    tags: [
      { name: 'Authentication', description: 'Authentication endpoints' },
      { name: 'Users', description: 'User management endpoints' },
      { name: 'Voters', description: 'Voter management endpoints' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65a1b2c3d4e5f6g7h8i9j0k1' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', format: 'email', example: 'john.doe@example.com' },
            status: { type: 'string', enum: ['active', 'inactive'], example: 'active' },
            role: { type: 'string', enum: ['admin', 'support'], example: 'admin' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Voter: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '65a1b2c3d4e5f6g7h8i9j0k1' },
            epic_no: { type: 'string', example: 'XKQ5571104' },
            status: { type: 'string', enum: ['VALID', 'INVALID', 'PENDING'], example: 'VALID' },
            name: { type: 'string', example: 'RAHUL GOTI' },
            name_in_regional_lang: { type: 'string', example: 'રાહુલ ગોટી' },
            age: { type: 'string', example: '26' },
            relation_type: { type: 'string', example: 'FTHR' },
            relation_name: { type: 'string', example: 'RAJUBHAI GOTI' },
            relation_name_in_regional_lang: { type: 'string', example: 'રાજુભાઇ ગોટી' },
            father_name: { type: 'string', example: 'RAJUBHAI GOTI' },
            gender: { type: 'string', enum: ['Male', 'Female', 'Other'], example: 'Male' },
            state: { type: 'string', example: 'GUJARAT' },
            district: { type: 'string', example: 'BOTAD' },
            city: { type: 'string', example: 'BOTAD' },
            pincode: { type: 'string', example: '364710' },
            country: { type: 'string', example: 'IN, IND, INDIA' },
            address_line: { type: 'string', example: 'Near Market' },
            assembly_constituency_number: { type: 'string', example: '107' },
            assembly_constituency: { type: 'string', example: 'BOTAD' },
            parliamentary_constituency_number: { type: 'string', example: '15' },
            parliamentary_constituency: { type: 'string', example: 'BHAVNAGAR' },
            part_number: { type: 'string', example: '291' },
            part_name: { type: 'string', example: 'ADATALA-2' },
            serial_number: { type: 'string', example: '40' },
            polling_station: { type: 'string', example: 'Vidhyamandir New Primary School' },
            address: { type: 'string', example: 'Vidhyamandir New Primary School' },
            photo: { type: 'string', example: 'https://example.com/photo.jpg' },
            responseType: { type: 'number', example: 1 },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Error message' }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Validation Error' },
            details: { type: 'array', items: { type: 'object' } }
          }
        }
      }
    },
    security: []
  }
};

export const swaggerUiOptions: any = {
  routePrefix: '/documentation',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: true,
    displayRequestDuration: true,
    filter: true,
    showCommonExtensions: true,
    tryItOutEnabled: true
  },
  staticCSP: true,
  transformStaticCSP: (header: any) => header,
  exposeRoute: true
};
