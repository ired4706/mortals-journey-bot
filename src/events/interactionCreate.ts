import type { GuildMember, Interaction, Collection } from "discord.js";
import type { Command } from "../types/command.js";
import { logger } from "../utils/logger.js";
import { hasCommandPermission } from "../utils/checkPermission.js";

export function createInteractionEvent(commands: Collection<string, Command>) {
  return {
    async execute(interaction: Interaction) {
      if (!interaction.isChatInputCommand()) {
        return;
      }

      const command = commands.get(interaction.commandName);

      if (!command) {
        return;
      }

      const member = interaction.member as GuildMember;

      const hasPermission = hasCommandPermission(
        member,
        interaction.commandName,
      );

      if (!hasPermission) {
        await interaction.reply({
          content: "You do not have permission to use this command.",
          ephemeral: true,
        });

        return;
      }

      try {
        await command.execute(interaction);
      } catch (error) {
        logger.error(`Command failed: ${interaction.commandName}`, error);

        if (interaction.replied) {
          return;
        }

        await interaction.reply({
          content: "Something went wrong.",
          ephemeral: true,
        });
      }
    },
  };
}
