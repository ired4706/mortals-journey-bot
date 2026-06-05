import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import type { ChatInputCommandInteraction, GuildMember } from "discord.js";
import type { Command } from "../types/command.js";
import { sendLog } from "../services/modLogService.js";
import { LOG_CHANNELS } from "../config/logs.js";

export const timeoutCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a member")

    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Member to timeout")
        .setRequired(true),
    )

    .addIntegerOption((option) =>
      option
        .setName("duration")
        .setDescription("Duration in minutes")
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(10080),
    )

    .addStringOption((option) =>
      option
        .setName("reason")
        .setDescription("Reason for timeout")
        .setRequired(false),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("user") as GuildMember | null;

    const duration = interaction.options.getInteger("duration", true);

    const reason =
      interaction.options.getString("reason") ?? "No reason provided";

    if (!target) {
      await interaction.reply({
        content: "Member not found.",
        ephemeral: true,
      });

      return;
    }

    if (!target.moderatable) {
      await interaction.reply({
        content: "I cannot timeout this member.",
        ephemeral: true,
      });

      return;
    }

    const durationMs = duration * 60 * 1000;

    await target.timeout(durationMs, reason);

    await sendLog({
      client: interaction.client,
      channelId: LOG_CHANNELS.moderation,
      title: "🔇 User Timed Out",
      description:
        `User: ${target}\n` +
        `Moderator: ${interaction.user}\n` +
        `Duration: ${duration} minute(s)\n` +
        `Reason: ${reason}`,
    });

    await interaction.reply({
      content: `🔇 <@${target.id}> has been timed out for ${duration} minute(s).`,
    });
  },
};
