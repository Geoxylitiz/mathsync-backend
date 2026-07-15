import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { PORT } from './env.js';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Geoxylitiz Backend API',
      version: '1.0.0',
      description: 'API documentation for the Geoxylitiz Backend application',
    },
    servers: [
      {
        url: `http://localhost:${PORT || 3000}`,
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routers/**/*.js'], // Path to the API docs
};

const specs = swaggerJsdoc(options);

export const setupSwagger = (app) => {
  app.use('/', swaggerUi.serve, swaggerUi.setup(specs));
  console.log(`Swagger docs are available at http://localhost:${PORT || 3000}`);
};
