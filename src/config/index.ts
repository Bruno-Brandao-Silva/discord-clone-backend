import 'dotenv/config';

export const config = {
  PORT: parseInt(process.env.PORT || '3333', 10),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/discord_clone_mvp',
  JWT_SECRET: process.env.JWT_SECRET || 'supersecret',
};
