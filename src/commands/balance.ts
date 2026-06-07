import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import type { ChatInputCommandInteraction, GuildMember } from "discord.js";
import type { Command } from "../types/command.js";
import { getProfiles } from "../database/userProfileDatabase.js";

export const balanceCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("balance")
    .setDescription("View spirit stone balance")
    .addUserOption((option) =>
      option.setName("user").setDescription("User to check").setRequired(false),
    ),

  aliases: ["bal"],

  async execute(interaction: ChatInputCommandInteraction) {
    const target =
      (interaction.options.getMember("user") as GuildMember | null) ??
      (interaction.member as GuildMember);

    const profiles = await getProfiles();

    const profile = profiles.find(
      (profile: any) => profile.userId === target.id,
    );

    const stones = profile?.spiritStones ?? 0;

    const embed = new EmbedBuilder()
      .setTitle(`💎 ${target.displayName}`)
      .setDescription(`Linh Thạch: **${stones}**`)
      .setThumbnail(target.user.displayAvatarURL());

    await interaction.reply({
      embeds: [embed],
    });
  },
};
