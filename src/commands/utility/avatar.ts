import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from '@/types';
import { EmbedFactory } from '@/utils';

export default defineCommand({
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Display a user avatar')
    .addUserOption((option) =>
      option.setName('user').setDescription('User to show avatar for').setRequired(false),
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const avatarUrl = user.displayAvatarURL({ size: 512, extension: 'png' });

    const embed = EmbedFactory.info(`${user.username}'s Avatar`)
      .setImage(avatarUrl)
      .setDescription(`[Download PNG](${avatarUrl})`);

    await interaction.reply({ embeds: [embed] });
  },
});
