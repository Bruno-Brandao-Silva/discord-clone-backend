import { Schema, model, Types } from 'mongoose';

export interface IServer extends Document {
  name: string;
  owner: Types.ObjectId;
  members: Types.ObjectId[];
}

const serverSchema = new Schema<IServer>({
  name: { type: String, required: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: Schema.Types.ObjectId, ref: 'User' }],
});

export const ServerModel = model<IServer>('Server', serverSchema);
