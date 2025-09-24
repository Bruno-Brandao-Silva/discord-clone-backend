import { ChannelModel } from './channel.model';
import { ServerModel } from '../servers/server.model';
import mongoose from 'mongoose';


export async function createChannel(name: string, serverId: string, ownerId: string) {
  const server = await ServerModel.findById(serverId);
  if (!server) {
    throw new Error('Server not found');
  }
  // Ensure ownerId is a string before comparison
  if (String(server.owner) !== ownerId) {
    throw new Error('Only the server owner can create channels');
  }
  return ChannelModel.create({ name, server: serverId });
}

export async function findChannelsByServer(serverId: string) {
  return ChannelModel.find({ server: serverId });
}

export async function isUserMemberOfChannelServer(userId: string, channelId: string): Promise<boolean> {
  const channel = await ChannelModel.findById(channelId).populate('server');
  if (!channel || !channel.server) {
    return false;
  }
  
  // The 'server' property is now populated, so we can access its members.
  // We need to cast it to the correct type to access the `members` property.
  const server = channel.server as any; // Or a more specific type if you have one
  
  // Ensure userId is a string before comparison with members array.
  // Members are ObjectIds, so we need to convert them to strings for comparison.
  return server.members.map((id: mongoose.Types.ObjectId) => id.toString()).includes(userId);
}
