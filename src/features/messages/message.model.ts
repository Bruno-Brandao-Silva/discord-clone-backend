import { Schema, model, Types, Document } from 'mongoose';

export interface IMessage extends Document {
  content: string;
  author: Types.ObjectId;
  channel: Types.ObjectId;
  timestamp: Date;
}

const messageSchema = new Schema<IMessage>({
  content: { type: String, required: true },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  channel: { type: Schema.Types.ObjectId, ref: 'Channel', required: true },
  timestamp: { type: Date, default: Date.now },
});

export const MessageModel = model<IMessage>('Message', messageSchema);
