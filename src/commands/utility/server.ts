import { SlashCommandBuilder, ChannelType } from 'discord.js';
import { defineCommand } from '@/types';
import { EmbedFactory } from '@/utils';

export default defineCommand({
  category: 'utility',
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('server')
    .setDescription('Display server information'),

  async execute(interaction) {
    const guild = interaction.guild!;
    await guild.fetch();

    const owner = await guild.fetchOwner();
    const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

    const embed = EmbedFactory.serverInfo(guild, [
      { name: 'Owner', value: owner.user.tag, inline: true },
      { name: 'Members', value: `${guild.memberCount}`, inline: true },
      { name: 'Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
      { name: 'Text Channels', value: `${textChannels}`, inline: true },
      { name: 'Voice Channels', value: `${voiceChannels}`, inline: true },
      { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
      { name: 'Boost Level', value: `${guild.premiumTier}`, inline: true },
      { name: 'Boosts', value: `${guild.premiumSubscriptionCount ?? 0}`, inline: true },
    ]).setDescription(guild.description ?? 'No description set');

    await interaction.reply({ embeds: [embed] });
  },
});
