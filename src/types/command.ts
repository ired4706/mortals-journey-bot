import type {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  SlashCommandOptionsOnlyBuilder,
} from "discord.js";

export interface Command {
  data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
  aliases?: string[];
  category?: string;
  cooldown?: number;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
}
