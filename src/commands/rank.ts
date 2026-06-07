import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import type { ChatInputCommandInteraction, GuildMember } from "discord.js";
import type { Command } from "../types/command.js";
import { getProfiles } from "../database/userProfileDatabase.js";
import { getRequiredExp } from "../services/levelService.js";
import { createProgressBar } from "../utils/progressBar.js";

export const rankCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("rank")
    .setDescription("View progression rank")

    .addUserOption((option) =>
      option.setName("user").setDescription("User to check").setRequired(false),
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    const target =
      (interaction.options.getMember("user") as GuildMember | null) ??
      (interaction.member as GuildMember);

    const profiles = await getProfiles();

    const profile = profiles.find(
      (profile: any) => profile.userId === target.id,
    );

    if (!profile) {
      await interaction.reply({
        content: "No profile found.",
        ephemeral: true,
      });

      return;
    }

    const requiredExp = getRequiredExp(profile.level);
    const progressBar = createProgressBar(profile.exp, requiredExp);
    const percentage = Math.floor((profile.exp / requiredExp) * 100);

    const embed = new EmbedBuilder()
      .setTitle(`📜 ${target.displayName}`)

      .setThumbnail(target.user.displayAvatarURL())

      .addFields(
        {
          name: "Level",
          value: profile.level.toString(),
          inline: true,
        },
        {
          name: "EXP",
          value: `${profile.exp} / ${requiredExp}`,
          inline: true,
        },
        {
          name: "Linh Thạch",
          value: profile.spiritStones.toString(),
          inline: true,
        },
        {
          name: "Messages",
          value: profile.messageCount.toString(),
          inline: true,
        },
        {
          name: "Progress",
          value: `${progressBar} ${percentage}%`,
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
