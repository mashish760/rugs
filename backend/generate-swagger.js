
const swaggerAutogen = require('swagger-autogen')({
  openapi: '3.0.0',
});

const outputFile = './swagger-output.json';

// Scan the main Express application and its imported route files.
const endpointsFiles = ['./server.js'];

const doc = {
  info: {
    title: 'My Node.js API',
    description: 'Complete REST API Documentation',
    version: '1.0.0',
  },

  servers: [
    {
      url: 'http://localhost:3004',
      description: 'Local development server',
    },
  ],

  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },

  tags: [
    { name: 'Auth', description: 'Authentication APIs' },
    { name: 'Users', description: 'User management APIs' },
    { name: 'Admin', description: 'Admin management APIs' },
  ],
};

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
  console.log('Swagger documentation generated successfully!');
});
