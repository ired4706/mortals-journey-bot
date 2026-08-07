import { SlashCommandBuilder } from "discord.js";
import type { ChatInputCommandInteraction, GuildMember } from "discord.js";
import type { Command } from "../types/command.js";
import { createWarning } from "../services/warnService.js";
import { sendLog } from "../services/modLogService.js";
import { LOG_CHANNELS } from "../config/logs.js";

export const warnCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member")

    .addUserOption((option) =>
      option.setName("user").setDescription("Member to warn").setRequired(true),
    )

    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for warning")
        .setRequired(true),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("user") as GuildMember | null;

    const reason = interaction.options.getString("reason", true);

    if (!target) {
      await interaction.reply({
        content: "Member not found.",
        ephemeral: true,
      });

      return;
    }

    await createWarning({
      guildId: interaction.guild!.id,
      userId: target.id,
      moderatorId: interaction.user.id,
      reason,
    });

    await sendLog({
      client: interaction.client,
      channelId: LOG_CHANNELS.moderation,
      title: "⚠ User Warned",
      description:
        `User: ${target}\n` +
        `Moderator: ${interaction.user}\n` +
        `Reason: ${reason}`,
    });

    await interaction.reply({
      content: `⚠ <@${target.id}> has been warned.\nReason: ${reason}`,
    });
  },
};
