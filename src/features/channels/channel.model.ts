import { Schema, model, Types, Document } from 'mongoose';

export interface IChannel extends Document {
  name: string;
  server: Types.ObjectId;
}

const channelSchema = new Schema<IChannel>({
  name: { type: String, required: true },
  server: { type: Schema.Types.ObjectId, ref: 'Server', required: true },
});

export const ChannelModel = model<IChannel>('Channel', channelSchema);
