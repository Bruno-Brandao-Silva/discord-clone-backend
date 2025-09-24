import { FastifyReply, FastifyRequest } from 'fastify';
import { createServer, findServersByMember } from './server.service';

export async function createServerHandler(
  request: FastifyRequest<{ Body: { name: string } }>,
  reply: FastifyReply
) {
  const { name } = request.body;
  const ownerId = request.user._id;

  try {
    const server = await createServer(name, ownerId);
    return reply.code(201).send(server);
  } catch (error) {
    console.error(error);
    return reply.code(500).send({ message: 'Error creating server' });
  }
}

export async function getMemberServersHandler(request: FastifyRequest, reply: FastifyReply) {
  const userId = request.user._id;

  try {
    const servers = await findServersByMember(userId);
    return reply.code(200).send(servers);
  } catch (error) {
    console.error(error);
    return reply.code(500).send({ message: 'Error fetching servers' });
  }
}
