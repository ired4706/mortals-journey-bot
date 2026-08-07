import { Message } from 'discord.js';
import { guildService } from '@/services/GuildService';
import { logger } from '@/utils';

/**
 * Auto-moderation foundation — extend with spam detection, link filtering, etc.
 */
export class AutoModService {
  private messageTracker = new Map<string, { count: number; firstAt: number }>();

  async checkMessage(message: Message): Promise<boolean> {
    if (!message.guild || message.author.bot) return true;

    const settings = await guildService.getOrCreate(message.guild.id);
    if (!settings.autoModEnabled) return true;

    const key = `${message.guild.id}:${message.author.id}`;
    const now = Date.now();
    const windowMs = 10_000;
    const tracked = this.messageTracker.get(key);

    if (!tracked || now - tracked.firstAt > windowMs) {
      this.messageTracker.set(key, { count: 1, firstAt: now });
      return true;
    }

    tracked.count += 1;
    if (tracked.count >= settings.autoModSpamThreshold) {
      logger.warn(`Auto-mod spam trigger: ${message.author.tag} in ${message.guild.name}`);
      await message.delete().catch(() => {});
      await message.author
        .send('Your message was removed for sending messages too quickly.')
        .catch(() => {});
      this.messageTracker.delete(key);
      return false;
    }

    return true;
  }
}

export const autoModService = new AutoModService();
