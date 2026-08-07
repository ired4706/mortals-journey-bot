import { guildRepository } from '@/repositories/GuildRepository';
import { GuildSettings } from '@/types';

const DEFAULT_GUILD_SETTINGS = (guildId: string): GuildSettings => ({
  guildId,
  prefix: '!',
  autoRoleIds: [],
  modRoleIds: [],
  autoModEnabled: false,
  autoModSpamThreshold: 5,
  reactionRoles: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export class GuildService {
  async getOrCreate(guildId: string): Promise<GuildSettings> {
    const existing = await guildRepository.findByGuildId(guildId);
    if (existing) return existing;

    const settings = DEFAULT_GUILD_SETTINGS(guildId);
    return guildRepository.saveSettings(settings);
  }

  async update(guildId: string, partial: Partial<GuildSettings>): Promise<GuildSettings> {
    const current = await this.getOrCreate(guildId);
    const updated = {
      ...current,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    return guildRepository.saveSettings(updated);
  }
}

export const guildService = new GuildService();
