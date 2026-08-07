import {
  AutocompleteInteraction,
  ChatInputCommandInteraction,
  PermissionResolvable,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
} from 'discord.js';

/** Supported slash-command builder shapes from discord.js v14 */
export type SlashCommandData =
  | SlashCommandBuilder
  | SlashCommandOptionsOnlyBuilder
  | SlashCommandSubcommandsOnlyBuilder;

/**
 * Standard command contract used by the loader, executor, and deploy script.
 *
 * The loader auto-fills `category` from the folder name when omitted.
 * `permissions` replaces the legacy `userPermissions` field (both still work).
 */
export interface Command {
  data: SlashCommandData;
  /** Folder name, e.g. "utility" — auto-filled by the loader from the parent folder when omitted */
  category?: string;
  cooldown?: number;
  /** Permissions the invoking member must have */
  permissions?: PermissionResolvable[];
  /** @deprecated Use `permissions` — kept for backward compatibility during migration */
  userPermissions?: PermissionResolvable[];
  /** Permissions the bot member must have in the guild */
  botPermissions?: PermissionResolvable[];
  /** Restrict to bot owner ID(s) from BOT_OWNER_IDS */
  ownerOnly?: boolean;
  /** Require a guild context (disallow DMs) */
  guildOnly?: boolean;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
  autocomplete?: (interaction: AutocompleteInteraction) => Promise<void>;
}

/** Helper for explicit, readable command definitions */
export function defineCommand(command: Command): Command {
  return command;
}
