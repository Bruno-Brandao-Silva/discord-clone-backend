import { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const userSchema = new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword: string | Buffer<ArrayBufferLike>) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const UserModel = model('User', userSchema);

// Zod Schemas for validation
export const createUserSchema = z.object({
  username: z.string({ error: 'Username is required' }),
  email: z.email({ error: 'Email is required' }),
  password: z.string({ error: 'Password is required' }).min(6),
});

export const createUserResponseSchema = z.object({
  userId: z.string(),
  username: z.string(),
});

export const userResponseSchema = z.object({
  _id: z.string(),
  username: z.string(),
  email: z.email(),
  createdAt: z.date(),
});

export const loginSchema = z.object({
  email: z.email({ error: 'Email is required' }),
  password: z.string({ error: 'Password is required' }),
});

export const loginResponseSchema = z.object({
  accessToken: z.string(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

