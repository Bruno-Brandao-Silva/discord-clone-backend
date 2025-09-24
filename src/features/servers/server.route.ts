import { FastifyInstance } from 'fastify';
import { createServerHandler, getMemberServersHandler } from './server.controller';

async function serverRoutes(server: FastifyInstance) {
  // All routes in this file are protected
  server.addHook('preHandler', server.authenticate);

  server.post('/', createServerHandler);
  server.get('/', getMemberServersHandler);
}

export default serverRoutes;
