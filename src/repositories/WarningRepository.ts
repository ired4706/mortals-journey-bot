import { BaseRepository } from '@/repositories/BaseRepository';
import { Warning } from '@/types';

export class WarningRepository extends BaseRepository<Warning> {
  constructor() {
    super('warnings');
  }

  async findByUser(guildId: string, userId: string): Promise<Warning[]> {
    return this.findWhere((w) => w.guildId === guildId && w.userId === userId);
  }

  async countByUser(guildId: string, userId: string): Promise<number> {
    const warnings = await this.findByUser(guildId, userId);
    return warnings.length;
  }
}

export const warningRepository = new WarningRepository();
