import { BaseRepository } from '@/repositories/BaseRepository';
import { GuildSettings } from '@/types';

export class GuildRepository extends BaseRepository<GuildSettings> {
  constructor() {
    super('guilds');
  }

  async findByGuildId(guildId: string): Promise<GuildSettings | undefined> {
    return this.findById(guildId);
  }

  async saveSettings(settings: GuildSettings): Promise<GuildSettings> {
    return this.save(settings.guildId, settings);
  }
}

export const guildRepository = new GuildRepository();
