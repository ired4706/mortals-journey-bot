import { SlashCommandBuilder } from "discord.js";
import type { ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../types/command.js";
import { removeWarning } from "../services/warnService.js";
import { sendLog } from "../services/modLogService.js";
import { LOG_CHANNELS } from "../config/logs.js";

export const unwarnCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("unwarn")
    .setDescription("Remove a warning")

    .addStringOption((option) =>
      option.setName("id").setDescription("Warning ID").setRequired(true),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const warningId = Number(interaction.options.getString("id", true));

    const removed = await removeWarning(warningId);

    if (!removed) {
      await interaction.reply({
        content: "Warning not found.",
        ephemeral: true,
      });

      return;
    }

    await interaction.reply({
      content: `Warning ${warningId} has been removed.`,
    });

    await sendLog({
      client: interaction.client,
      channelId: LOG_CHANNELS.moderation,
      title: "⚠ Warning Removed",
      description:
        `Moderator: ${interaction.user}\n` + `Warning ID: ${warningId}`,
    });
  },
};
