import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { defineCommand } from '@/types';
import { moderationService } from '@/services';
import { EmbedFactory } from '@/utils';

export default defineCommand({
  category: 'moderation',
  guildOnly: true,
  permissions: [PermissionFlagsBits.ModerateMembers],
  botPermissions: [PermissionFlagsBits.ModerateMembers],
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member for rule violations')
    .addUserOption((option) =>
      option.setName('member').setDescription('Member to warn').setRequired(true),
    )
    .addStringOption((option) =>
      option.setName('reason').setDescription('Reason for the warning').setRequired(true),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('member', true);
    const reason = interaction.options.getString('reason', true);

    const target = await interaction.guild!.members.fetch(targetUser.id);
    const modMember = await interaction.guild!.members.fetch(interaction.user.id);

    const { totalWarnings } = await moderationService.warn(target, modMember, reason);

    const embed = EmbedFactory.moderationAction('Warned', target, modMember.user, reason).addFields({
      name: 'Total Warnings',
      value: `${totalWarnings}`,
      inline: true,
    });

    await interaction.reply({ embeds: [embed] });
  },
});
