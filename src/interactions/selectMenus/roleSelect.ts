import { MessageFlags } from 'discord.js';
import { SelectMenuHandlerDefinition } from '@/types';
import { EmbedFactory } from '@/utils';

const handler: SelectMenuHandlerDefinition = {
  customId: 'role_select',
  async execute(interaction) {
    if (!interaction.guild) return;

    const roleId = interaction.values[0];
    const member = await interaction.guild.members.fetch(interaction.user.id);
    const { roleService } = await import('@/services');

    const hasRole = member.roles.cache.has(roleId);
    await roleService.toggleReactionRole(member, roleId, !hasRole);

    await interaction.reply({
      embeds: [
        EmbedFactory.success('Role Updated', hasRole ? 'Role removed.' : 'Role assigned!'),
      ],
      flags: MessageFlags.Ephemeral,
    });
  },
};

export default handler;
