import { GuildMember, TextChannel } from 'discord.js';
import { guildService } from '@/services/GuildService';
import { roleService } from '@/services/RoleService';
import { EmbedFactory } from '@/utils';

export class OnboardingService {
  async handleMemberJoin(member: GuildMember): Promise<void> {
    const settings = await guildService.getOrCreate(member.guild.id);

    await roleService.applyAutoRoles(member);

    if (!settings.welcomeChannelId) return;

    const channel = member.guild.channels.cache.get(settings.welcomeChannelId);
    if (!channel?.isTextBased()) return;

    const embed = EmbedFactory.success(
      `Welcome, ${member.displayName}!`,
      settings.welcomeMessage ??
        'Welcome to the server! Explore quests with `/task`, check your `/profile`, and begin your journey.',
    )
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'Member Count', value: `${member.guild.memberCount}`, inline: true },
        { name: 'Cultivation Stage', value: 'Mortal', inline: true },
      );

    await (channel as TextChannel).send({ content: `<@${member.id}>`, embeds: [embed] }).catch(() => {});
  }
}

export const onboardingService = new OnboardingService();
