import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import type { ChatInputCommandInteraction, Role } from "discord.js";
import type { Command } from "../types/command.js";

export const roleinfoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName("roleinfo")
    .setDescription("View information about a role")
    .addRoleOption((option) =>
      option.setName("role").setDescription("Role to check").setRequired(true),
    ),

  aliases: ["ri"],

  async execute(interaction: ChatInputCommandInteraction) {
    const role = interaction.options.getRole("role", true) as Role;
    // const permissions = role.permissions.toArray().slice(0, 10).join(", ");
    const memberCount = role.members.size;

    const embed = new EmbedBuilder()
      .setTitle(`🎭 ${role.name}`)
      .setColor(role.color || null)
      .addFields(
        {
          name: "Role ID",
          value: role.id,
          inline: true,
        },
        {
          name: "Members",
          value: memberCount.toString(),
          inline: true,
        },
        {
          name: "Position",
          value: role.position.toString(),
          inline: true,
        },
        {
          name: "Mentionable",
          value: role.mentionable ? "Yes" : "No",
          inline: true,
        },
        {
          name: "Hoisted",
          value: role.hoist ? "Yes" : "No",
          inline: true,
        },
        {
          name: "Created",
          value: `<t:${Math.floor(role.createdTimestamp / 1000)}:F>`,
        },
        // {
        //   name: "Permissions",
        //   value: permissions || "None",
        // },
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
