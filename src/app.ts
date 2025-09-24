import fastify, { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import jwt from '@fastify/jwt';
import cors from '@fastify/cors';
// Corrigindo os imports do Swagger para evitar conflito de tipos
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

import { config } from './config';
import userRoutes from './features/users/user.route';
import serverRoutes from './features/servers/server.route';
import channelRoutes from './features/channels/channel.route';
import { setupWebSocket } from './core/websocket';

// Augment FastifyRequest to include the 'user' property from JWT
declare module 'fastify' {
  export interface FastifyRequest {
    user: {
      _id: string;
    };
  }
}
declare module '@fastify/jwt' {
  interface FastifyJWT {
    user: {
      _id: string;
    };
  }
}

export async function buildApp(): Promise<FastifyInstance> {
  const app = fastify({
    logger: {
      transport: {
        target: 'pino-pretty',
      },
    },
  }).withTypeProvider();

  // Set Zod as the validator and serializer
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Register Swagger with OpenAPI 3.0 configuration
  await app.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Discord Clone API',
        description: 'API for a simplified Discord clone',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${config.PORT}`,
          description: 'Development server'
        }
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
      tags: [{ name: 'Users', description: 'User related end-points' }],
    },
  });

  // Register Swagger UI
  await app.register(fastifySwaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: false,
    },
    staticCSP: true,
  });


  // Register Plugins
  await app.register(cors, {
    origin: '*', // For development, allow all origins. Change for production.
  });

  await app.register(jwt, { secret: config.JWT_SECRET });

  // Add authentication decorator
  app.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.send(err);
    }
  });

  // Connect to Database
  try {
    await mongoose.connect(config.MONGO_URI);
    app.log.info('MongoDB connected successfully');
  } catch (e) {
    app.log.error(e, 'Failed to connect to MongoDB');
    process.exit(1);
  }

  // Register Routes
  await app.register(userRoutes, { prefix: '/api/users' });
  await app.register(serverRoutes, { prefix: '/api/servers' });
  await app.register(channelRoutes, { prefix: '/api/servers' });

  // Setup WebSocket
  const io = new Server(app.server, {
    cors: {
      origin: "*", // For development, allow all origins. Change for production.
    }
  });
  setupWebSocket(io);
  app.decorate('io', io);

  return app;
}
