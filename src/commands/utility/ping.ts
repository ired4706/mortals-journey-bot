import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from '@/types';
import { EmbedFactory } from '@/utils';

export default defineCommand({
  category: 'utility',
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check bot latency and API response time'),

  async execute(interaction) {
    const sent = Date.now();
    const wsLatency = interaction.client.ws.ping;

    await interaction.deferReply();

    const roundTrip = Date.now() - sent;

    const embed = EmbedFactory.info('🏓 Pong!', 'Bot is online and responding.').addFields(
      { name: 'WebSocket', value: `${wsLatency}ms`, inline: true },
      { name: 'Round Trip', value: `${roundTrip}ms`, inline: true },
    );

    await interaction.editReply({ embeds: [embed] });
  },
});
