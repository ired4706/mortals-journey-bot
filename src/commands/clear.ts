import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import type { ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../types/command.js";
import { sendLog } from "../services/modLogService.js";
import { LOG_CHANNELS } from "../config/logs.js";

export const clearCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("clear")
    .setDescription("Delete messages")
    .addIntegerOption((option) =>
      option
        .setName("amount")
        .setDescription("Number of messages")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const amount = interaction.options.getInteger("amount", true);
    const channel = interaction.channel;

    if (!channel || !channel.isTextBased()) {
      await interaction.reply({
        content: "This command can only be used in text channels.",
        ephemeral: true,
      });

      return;
    }

    if (!("bulkDelete" in channel)) {
      await interaction.reply({
        content: "This channel does not support bulk delete.",
        ephemeral: true,
      });

      return;
    }

    const messages = await channel.bulkDelete(amount, true);

    await sendLog({
      client: interaction.client,
      channelId: LOG_CHANNELS.moderation,
      title: "🧹 Messages Cleared",
      description:
        `Moderator: ${interaction.user}\n` +
        `Channel: ${channel}\n` +
        `Deleted Messages: ${messages.size}`,
    });

    await interaction.reply({
      content: `🧹 Deleted ${messages.size} messages.`,
      ephemeral: true,
    });
  },
};
