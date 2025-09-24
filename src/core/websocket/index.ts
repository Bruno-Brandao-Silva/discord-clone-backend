import { Server, Socket } from 'socket.io';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { config } from '../../config';
import { createMessage } from '../../features/messages/message.service';
import { isUserMemberOfChannelServer } from '../../features/channels/channel.service';

interface AuthenticatedSocket extends Socket {
  user?: { _id: string };
}

export function setupWebSocket(io: Server) {
  // WebSocket JWT Authentication Middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: Token not provided'));
    }

    jwt.verify(token, config.JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return next(new Error('Authentication error: Invalid token'));
      }
      socket.user = decoded as { _id: string };
      next();
    });
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.id} - UserID: ${socket.user?._id}`);

    socket.on('joinChannel', ({ channelId }: { channelId: string }) => {
      console.log(`User ${socket.user?._id} joining channel ${channelId}`);
      socket.join(channelId);
    });

    socket.on(
      'sendMessage',
      async ({ channelId, content }: { channelId: string; content: string }) => {
        if (!socket.user) return;

        try {
          // Verify user is a member of the server this channel belongs to
          const isMember = await isUserMemberOfChannelServer(socket.user._id, channelId);
          if (!isMember) {
            socket.emit('error', 'You are not a member of this server.');
            return;
          }
          
          const message = await createMessage({
            channelId,
            content,
            authorId: socket.user._id,
          });
          
          // Broadcast the new message to everyone in the channel room
          io.to(channelId).emit('newMessage', message);
        } catch (error) {
          console.error('Error sending message:', error);
          socket.emit('error', 'Failed to send message.');
        }
      }
    );

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
}
