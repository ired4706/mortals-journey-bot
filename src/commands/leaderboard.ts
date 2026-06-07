import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import type { ChatInputCommandInteraction } from "discord.js";
import type { Command } from "../types/command.js";
import { getProfiles } from "../database/userProfileDatabase.js";
import { LEADERBOARD_TYPES } from "../config/leaderboards.js";

type LeaderboardType = keyof typeof LEADERBOARD_TYPES;

export const leaderboardCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("View server leaderboard")
    .addStringOption((option) =>
      option
        .setName("type")
        .setDescription("Leaderboard type")
        .setRequired(false)
        .addChoices(
          {
            name: "Level",
            value: "level",
          },
          {
            name: "Linh Thạch",
            value: "stones",
          },
          {
            name: "Messages",
            value: "messages",
          },
        ),
    ),

  aliases: ["lb"],

  async execute(interaction: ChatInputCommandInteraction) {
    const type = (interaction.options.getString("type") ??
      "level") as LeaderboardType;

    const leaderboardType = LEADERBOARD_TYPES[type];

    const profiles = await getProfiles();

    const sortedProfiles = [...profiles]
      .sort(leaderboardType.sort)
      .slice(0, 10);

    const leaderboard = await Promise.all(
      sortedProfiles.map(async (profile: any, index: number) => {
        const user = await interaction.client.users.fetch(profile.userId);

        let medal = "";

        if (index === 0) {
          medal = "🥇";
        } else if (index === 1) {
          medal = "🥈";
        } else if (index === 2) {
          medal = "🥉";
        } else {
          medal = `#${index + 1}`;
        }

        let value = "";

        switch (type) {
          case "level":
            value = `Level ${profile.level} ` + `(${profile.exp} EXP)`;
            break;

          case "stones":
            value = `${profile.spiritStones} Linh Thạch`;
            break;

          case "messages":
            value = `${profile.messageCount} Messages`;
            break;
        }

        return `${medal} ` + `${user.username} ` + `— ${value}`;
      }),
    );

    const embed = new EmbedBuilder()
      .setTitle(`🏆 ${leaderboardType.label} Leaderboard`)
      .setDescription(leaderboard.join("\n"))
      .setTimestamp();

    await interaction.reply({
      embeds: [embed],
    });
  },
};
