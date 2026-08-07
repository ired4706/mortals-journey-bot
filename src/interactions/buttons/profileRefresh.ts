import { MessageFlags } from 'discord.js';
import { ButtonHandlerDefinition } from '@/types';
import { EmbedFactory } from '@/utils';

const handler: ButtonHandlerDefinition = {
  customId: 'profile_refresh',
  async execute(interaction) {
    await interaction.reply({
      embeds: [EmbedFactory.info('Profile', 'Use `/profile` to view your latest stats.')],
      flags: MessageFlags.Ephemeral,
    });
  },
};

export default handler;
