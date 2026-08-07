import dotenv from 'dotenv';
import path from 'path';
import { BotConfig } from '@/config/client';

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: BotConfig = {
  token: requireEnv('DISCORD_TOKEN'),
  clientId: requireEnv('CLIENT_ID'),
  guildId: process.env.GUILD_ID,
  ownerIds: (process.env.BOT_OWNER_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean),
  logLevel: (process.env.LOG_LEVEL as BotConfig['logLevel']) ?? 'info',
  dataDir: path.resolve(process.env.DATA_DIR ?? './data'),
};
