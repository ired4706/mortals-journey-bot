import { GatewayIntentBits, Partials } from 'discord.js';
import { Client } from '@/config/client';
import { config } from '@/config';
import { loadCommands, loadEvents, loadInteractions } from '@/handlers';
import { storage } from '@/storage';
import { registerDefaultJobs, scheduler } from '@/schedulers';
import { logger } from '@/utils';

async function main(): Promise<void> {
  logger.setLevel(config.logLevel);

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.GuildMessageReactions,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildModeration,
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction],
  });

  await loadCommands(client);
  await loadEvents(client);
  await loadInteractions();
  registerDefaultJobs();

  await client.login(config.token);

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received — shutting down...`);
    scheduler.stopAll();
    await storage.flush();
    client.destroy();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((error) => {
  logger.error('Fatal startup error:', error);
  process.exit(1);
});
