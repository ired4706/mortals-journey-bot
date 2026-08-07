import {
  AutocompleteInteraction,
  ChatInputCommandInteraction,
  MessageFlags,
} from 'discord.js';
import { config } from '@/config';
import { Command } from '@/types';
import { cooldownManager } from '@/utils/cooldownManager';
import { handleCommandError, handleInteractionError } from '@/utils/errorHandler';
import { logger } from '@/utils/logger';
import { PermissionChecker } from '@/utils/permissionChecker';
import { safeAsyncRethrow } from '@/utils/safeAsync';

/** Resolve permissions field — supports legacy userPermissions */
function getUserPermissions(command: Command) {
  return command.permissions ?? command.userPermissions;
}

/**
 * Central command gate + executor.
 * All slash-command validation lives here so individual commands stay focused on business logic.
 */
export async function runCommand(interaction: ChatInputCommandInteraction): Promise<void> {
  const command = interaction.client.commands.get(interaction.commandName);

  if (!command) {
    await interaction.reply({
      content: 'This command is not available.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (command.guildOnly && !interaction.inGuild()) {
    await interaction.reply({
      content: 'This command can only be used inside a server.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (command.ownerOnly && !PermissionChecker.isOwner(interaction.user.id, config.ownerIds)) {
    await interaction.reply({
      content: 'This command is restricted to the bot owner.',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (command.cooldown) {
    const key = cooldownManager.commandKey(interaction.user.id, command.data.name);
    const remaining = cooldownManager.getRemaining(key);

    if (remaining > 0) {
      await interaction.reply({
        content: `Please wait ${remaining}s before using \`/${command.data.name}\` again.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    cooldownManager.set(key, command.cooldown);
  }

  const userPermissions = getUserPermissions(command);

  if (userPermissions?.length && interaction.inGuild()) {
    const member = await PermissionChecker.resolveMember(
      interaction.guild!,
      interaction.member,
      interaction.user.id,
    );

    if (!PermissionChecker.hasPermissions(member, userPermissions)) {
      await interaction.reply({
        content: `You need these permissions: ${PermissionChecker.formatMissing(member, userPermissions)}`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
  }

  if (command.botPermissions?.length && interaction.guild) {
    const me = interaction.guild.members.me;

    if (me && !PermissionChecker.hasPermissions(me, command.botPermissions)) {
      await interaction.reply({
        content: 'I do not have the required permissions to run this command.',
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
  }

  await safeAsyncRethrow(
    `Command /${command.data.name} failed`,
    () => command.execute(interaction),
    {
      command: command.data.name,
      category: command.category,
      userId: interaction.user.id,
      guildId: interaction.guildId ?? undefined,
    },
  ).catch((error) => handleCommandError(interaction, error));
}

export async function runAutocomplete(interaction: AutocompleteInteraction): Promise<void> {
  const command = interaction.client.commands.get(interaction.commandName);
  if (!command?.autocomplete) return;

  try {
    await command.autocomplete(interaction);
  } catch (error) {
    logger.error(`Autocomplete failed for /${interaction.commandName}`, {
      command: interaction.commandName,
    }, error);
    handleInteractionError(interaction, error, { command: interaction.commandName });
  }
}
