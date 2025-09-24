import { MessageModel } from './message.model';

interface CreateMessageInput {
  content: string;
  authorId: string;
  channelId: string;
}

export async function createMessage({ content, authorId, channelId }: CreateMessageInput) {
  const message = await MessageModel.create({
    content,
    author: authorId,
    channel: channelId,
  });

  // Populate author information before returning
  return message.populate({ path: 'author', select: 'username' });
}
