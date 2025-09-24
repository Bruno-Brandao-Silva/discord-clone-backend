import { FastifyInstance } from 'fastify';
import { createChannelHandler, getChannelsHandler } from './channel.controller';

async function channelRoutes(server: FastifyInstance) {
  // All routes are protected and prefixed with /:serverId/channels
  server.addHook('preHandler', server.authenticate);

  server.post('/:serverId/channels', createChannelHandler);
  server.get('/:serverId/channels', getChannelsHandler);
}

export default channelRoutes;
