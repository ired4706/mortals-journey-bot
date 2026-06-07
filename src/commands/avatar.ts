import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import type { ChatInputCommandInteraction, GuildMember } from "discord.js";
import type { Command } from "../types/command.js";

export const avatarCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("avatar")
    .setDescription("View a user avatar")
    .addUserOption((option) =>
      option.setName("user").setDescription("User to view").setRequired(false),
    ),

  aliases: ["ava"],

  async execute(interaction: ChatInputCommandInteraction) {
    const target =
      (interaction.options.getMember("user") as GuildMember | null) ??
      (interaction.member as GuildMember);

    const avatarUrl = target.user.displayAvatarURL({
      size: 4096,
    });

    const embed = new EmbedBuilder()
      .setTitle(`🖼 Avatar of ${target.displayName}`)
      .setImage(avatarUrl)
      .setFooter({
        text: `Requested by ${interaction.user.tag}`,
      })
      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
    });
  },
};
