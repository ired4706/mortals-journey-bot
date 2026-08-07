import { REST, Routes } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { config } from '@/config';
import { Command } from '@/types';
import { isHotReloadEnabled, loadModule, logger, resolveSourceDir } from '@/utils';

type CommandModule = { default?: Command; command?: Command };

function normalizeCommand(mod: CommandModule, folderCategory: string): Command | undefined {
  const command = mod.default ?? mod.command;
  if (!command?.data) return undefined;

  if (!command.category) {
    command.category = folderCategory;
  }

  return command;
}

/**
 * Deploy slash commands to Discord.
 * Uses GUILD_ID for fast guild-scoped deployment during development.
 * Omit GUILD_ID to register globally (can take up to an hour).
 */
async function deployCommands(): Promise<void> {
  const commands: Command[] = [];
  const commandsPath = resolveSourceDir('commands');
  const categories = fs
    .readdirSync(commandsPath, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    const files = fs
      .readdirSync(categoryPath)
      .filter((f) => (f.endsWith('.ts') || f.endsWith('.js')) && !f.startsWith('.'));

    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      const imported = await loadModule<CommandModule>(filePath, { hot: isHotReloadEnabled() });
      const command = normalizeCommand(imported, category);

      if (command?.data) {
        commands.push(command);
      }
    }
  }

  const rest = new REST({ version: '10' }).setToken(config.token);
  const body = commands.map((cmd) => cmd.data.toJSON());

  logger.info(`Deploying ${body.length} slash command(s)...`);

  if (config.guildId) {
    await rest.put(Routes.applicationGuildCommands(config.clientId, config.guildId), { body });
    logger.info(`Guild commands deployed to ${config.guildId}`);
  } else {
    await rest.put(Routes.applicationCommands(config.clientId), { body });
    logger.info('Global commands deployed');
  }
}

deployCommands().catch((error) => {
  logger.error('Command deployment failed:', error);
  process.exit(1);
});
