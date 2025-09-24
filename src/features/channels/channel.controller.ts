import { FastifyReply, FastifyRequest } from 'fastify';
import { createChannel, findChannelsByServer } from './channel.service';

export async function createChannelHandler(
  request: FastifyRequest<{ Params: { serverId: string }; Body: { name: string } }>,
  reply: FastifyReply
) {
  const { serverId } = request.params;
  const { name } = request.body;
  const ownerId = request.user._id;

  try {
    const channel = await createChannel(name, serverId, ownerId);
    return reply.code(201).send(channel);
  } catch (error: any) {
    console.error(error);
    if (error.message === 'Only the server owner can create channels') {
      return reply.code(403).send({ message: error.message });
    }
    return reply.code(500).send({ message: 'Error creating channel' });
  }
}

export async function getChannelsHandler(
  request: FastifyRequest<{ Params: { serverId: string } }>,
  reply: FastifyReply
) {
  const { serverId } = request.params;
  try {
    const channels = await findChannelsByServer(serverId);
    return reply.code(200).send(channels);
  } catch (error) {
    console.error(error);
    return reply.code(500).send({ message: 'Error fetching channels' });
  }
}
