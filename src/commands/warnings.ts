import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import type { ChatInputCommandInteraction, GuildMember } from "discord.js";
import type { Command } from "../types/command.js";
import { getUserWarnings } from "../services/warnService.js";

export const warningsCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View member warnings")

    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Member to check")
        .setRequired(true),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target = interaction.options.getMember("user") as GuildMember | null;

    if (!target) {
      await interaction.reply({
        content: "Member not found.",
        ephemeral: true,
      });

      return;
    }

    const warnings = await getUserWarnings(interaction.guild!.id, target.id);

    const embed = new EmbedBuilder()
      .setTitle(`⚠ Warnings for ${target.displayName}`)
      .setDescription(
        warnings.length === 0
          ? "No warnings found."
          : warnings
              .map(
                (warning: any, index: number) =>
                  `${index + 1}. ${warning.reason}\n
                ID: ${warning.id}\n
                Moderator: <@${warning.moderator_id}>\n
                Date: <t:${Math.floor(
                  new Date(warning.created_at / 1000).getTime() / 1000,
                )}:R>`,
              )
              .join("\n\n"),
      );

    await interaction.reply({
      embeds: [embed],
    });
  },
};
