import {
  ChatInputCommandInteraction,
  Interaction,
  MessageFlags,
} from 'discord.js';
import { EmbedFactory } from '@/utils/embedBuilder';
import { logger, LogContext } from '@/utils/logger';

export class BotError extends Error {
  constructor(
    message: string,
    public readonly userMessage?: string,
  ) {
    super(message);
    this.name = 'BotError';
  }
}

function userFacingMessage(error: unknown): string {
  if (error instanceof BotError) {
    return error.userMessage ?? error.message;
  }
  return 'An unexpected error occurred. Please try again later.';
}

function logError(error: unknown, context?: LogContext): void {
  if (error instanceof BotError) {
    logger.warn(error.message, context);
    return;
  }
  logger.error('Unhandled error', context, error);
}

/** Reply safely to any repliable interaction */
export async function replyWithError(interaction: Interaction, message: string): Promise<void> {
  if (!interaction.isRepliable()) return;

  const embed = EmbedFactory.error('Error', message);

  try {
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ embeds: [embed], flags: MessageFlags.Ephemeral });
    } else {
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
  } catch (replyError) {
    logger.error('Failed to send error response', { interactionType: String(interaction.type) }, replyError);
  }
}

export function handleInteractionError(interaction: Interaction, error: unknown, context?: LogContext): void {
  logError(error, context);
  void replyWithError(interaction, userFacingMessage(error));
}

export function handleCommandError(
  interaction: ChatInputCommandInteraction,
  error: unknown,
  context?: LogContext,
): void {
  handleInteractionError(interaction, error, {
    command: interaction.commandName,
    userId: interaction.user.id,
    guildId: interaction.guildId ?? undefined,
    ...context,
  });
}

/** Called when no component handler matches a button/select/modal interaction */
export async function handleUnknownInteraction(interaction: Interaction): Promise<void> {
  logger.debug('Unknown interaction — no handler registered', {
    interactionType: String(interaction.type),
    customId: 'customId' in interaction ? String(interaction.customId) : undefined,
  });

  if (!interaction.isRepliable() || interaction.replied || interaction.deferred) return;

  await replyWithError(interaction, 'This interaction is no longer available or is not recognized.');
}
