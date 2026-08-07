import { Event } from '@/types';
import { guildService } from '@/services/GuildService';
import { roleService } from '@/services/RoleService';

const event: Event<'messageReactionAdd'> = {
  name: 'messageReactionAdd',
  domain: 'tracking',
  async execute(reaction, user) {
    if (user.bot) return;

    if (reaction.partial) {
      try {
        await reaction.fetch();
      } catch {
        return;
      }
    }

    const message = reaction.message;
    if (!message.guild) return;

    const settings = await guildService.getOrCreate(message.guild.id);
    const emoji = reaction.emoji.id ?? reaction.emoji.name;
    if (!emoji) return;

    const mapping = settings.reactionRoles.find(
      (r) => r.messageId === message.id && r.emoji === emoji,
    );
    if (!mapping) return;

    const member = await message.guild.members.fetch(user.id);
    await roleService.toggleReactionRole(member, mapping.roleId, true);
  },
};

export default event;
