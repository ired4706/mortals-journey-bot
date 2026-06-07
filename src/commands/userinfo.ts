import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

import type { ChatInputCommandInteraction, GuildMember } from "discord.js";

import type { Command } from "../types/command.js";

export const userinfoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("View information about a member")
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Member to check")
        .setRequired(false),
    ),

  aliases: ["ui"],

  async execute(interaction: ChatInputCommandInteraction) {
    const target =
      (interaction.options.getMember("user") as GuildMember | null) ??
      (interaction.member as GuildMember);

    const roles = target.roles.cache
      .filter((role) => role.id !== interaction.guild?.id)
      .map((role) => role)
      .join(", ");

    const embed = new EmbedBuilder()
      .setTitle(`👤 ${target.displayName}`)
      .setThumbnail(target.user.displayAvatarURL())
      .addFields(
        {
          name: "User ID",
          value: target.id,
          inline: true,
        },
        {
          name: "Nickname",
          value: target.nickname ?? "None",
          inline: true,
        },
        {
          name: "Account Created",
          value: `<t:${Math.floor(target.user.createdTimestamp / 1000)}:F>`,
        },
        {
          name: "Joined Server",
          value: target.joinedTimestamp
            ? `<t:${Math.floor(target.joinedTimestamp / 1000)}:F>`
            : "Unknown",
        },
        {
          name: "Roles",
          value: roles || "None",
        },
      )

      .setFooter({
        text: `Requested by ${interaction.user.tag}`,
      })

      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
    });
  },
};
