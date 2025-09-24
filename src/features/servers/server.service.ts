import { ServerModel } from './server.model';

export async function createServer(name: string, ownerId: string) {
  return ServerModel.create({
    name,
    owner: ownerId,
    members: [ownerId], // Owner is automatically a member
  });
}

export async function findServersByMember(userId: string) {
  return ServerModel.find({ members: userId });
}
