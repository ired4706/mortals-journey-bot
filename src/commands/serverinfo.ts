import { SlashCommandBuilder, EmbedBuilder, ChannelType } from "discord.js";

import type { ChatInputCommandInteraction } from "discord.js";

import type { Command } from "../types/command.js";

export const serverinfoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription("View server information"),

  aliases: ["si"],

  async execute(interaction: ChatInputCommandInteraction) {
    const guild = interaction.guild;

    if (!guild) {
      await interaction.reply({
        content: "This command can only be used in a server.",
        ephemeral: true,
      });

      return;
    }

    const owner = await guild.fetchOwner();

    const textChannels = guild.channels.cache.filter(
      (channel) => channel.type === ChannelType.GuildText,
    ).size;

    const voiceChannels = guild.channels.cache.filter(
      (channel) => channel.type === ChannelType.GuildVoice,
    ).size;

    const embed = new EmbedBuilder()
      .setTitle(`🏰 ${guild.name}`)
      .setThumbnail(guild.iconURL() ?? null)
      .addFields(
        {
          name: "Owner",
          value: `${owner.user}`,
          inline: true,
        },
        {
          name: "Members",
          value: guild.memberCount.toString(),
          inline: true,
        },
        {
          name: "Boost Level",
          value: guild.premiumTier.toString(),
          inline: true,
        },
        {
          name: "Text Channels",
          value: textChannels.toString(),
          inline: true,
        },
        {
          name: "Voice Channels",
          value: voiceChannels.toString(),
          inline: true,
        },
        {
          name: "Roles",
          value: guild.roles.cache.size.toString(),
          inline: true,
        },
        {
          name: "Created",
          value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`,
        },
      )
      .setFooter({
        text: `Server ID: ${guild.id}`,
      })
      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
    });
  },
};
