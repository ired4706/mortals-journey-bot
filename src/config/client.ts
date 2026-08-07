import { Collection, Client as DiscordClient } from 'discord.js';
import { Command } from '@/types/command';

/**
 * Extended Discord client with typed command collection.
 * Attach services/repositories here as the bot grows.
 */
export class Client extends DiscordClient {
  commands = new Collection<string, Command>();
}

export interface BotConfig {
  token: string;
  clientId: string;
  guildId?: string;
  /** Bot owner user IDs — comma-separated in BOT_OWNER_IDS */
  ownerIds: string[];
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  dataDir: string;
}
