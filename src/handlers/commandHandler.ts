import fs from 'fs';
import path from 'path';
import { Client } from '@/config/client';
import { Command } from '@/types';
import { isHotReloadEnabled, loadModule, logger, resolveSourceDir } from '@/utils';

type CommandModule = { default?: Command; command?: Command };

function parseCommand(mod: CommandModule, folderCategory: string, file: string): Command | undefined {
  const command = mod.default ?? mod.command;

  if (!command?.data || !command.execute) {
    logger.warn(`Skipping invalid command file: ${folderCategory}/${file}`);
    return undefined;
  }

  if (!command.category) {
    command.category = folderCategory;
  }

  return command;
}

/**
 * Loads slash commands from src/commands/{category}/*.ts
 * Supports hot reload by clearing the require cache during development.
 */
export async function loadCommands(client: Client): Promise<void> {
  client.commands.clear();

  const commandsPath = resolveSourceDir('commands');
  const categories = fs
    .readdirSync(commandsPath, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  let count = 0;
  const hot = isHotReloadEnabled();

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    const files = fs
      .readdirSync(categoryPath)
      .filter((f) => (f.endsWith('.ts') || f.endsWith('.js')) && !f.startsWith('.'));

    for (const file of files) {
      const filePath = path.join(categoryPath, file);
      const imported = await loadModule<CommandModule>(filePath, { hot });
      const command = parseCommand(imported, category, file);

      if (!command) continue;

      client.commands.set(command.data.name, command);
      count++;
      logger.debug(`Loaded command: /${command.data.name}`, { category });
    }
  }

  logger.info(`Loaded ${count} slash command(s)`, { categories: categories.length });
}

/** Reload commands without restarting the process (dev helper) */
export async function reloadCommands(client: Client): Promise<void> {
  logger.info('Reloading slash commands...');
  await loadCommands(client);
}
