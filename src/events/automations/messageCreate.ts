import { Event } from '@/types';
import { userService, autoModService } from '@/services';
import { guildService } from '@/services/GuildService';
import { configRepository } from '@/repositories/ConfigRepository';
import { cooldownManager } from '@/utils';
import { processMessageTriggers } from '@/automations/messageTriggers';

const event: Event<'messageCreate'> = {
  name: 'messageCreate',
  domain: 'automations',
  async execute(message) {
    if (!message.guild || message.author.bot) return;

    const allowed = await autoModService.checkMessage(message);
    if (!allowed) return;

    await processMessageTriggers(message);

    const botConfig = await configRepository.get();
    const xpKey = `xp:${message.guild.id}:${message.author.id}`;

    if (!cooldownManager.isOnCooldown(xpKey)) {
      cooldownManager.set(xpKey, botConfig.defaultXpCooldown);
      const result = await userService.trackMessage(message.author.id, message.guild.id);

      if (result?.leveledUp) {
        const settings = await guildService.getOrCreate(message.guild.id);
        const channelId = settings.levelUpChannelId ?? message.channel.id;
        const channel = message.guild.channels.cache.get(channelId);

        if (channel?.isTextBased()) {
          await channel
            .send(`🎉 <@${message.author.id}> reached **Level ${result.profile.level}**!`)
            .catch(() => {});
        }
      }
    }
  },
};

export default event;
