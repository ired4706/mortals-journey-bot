import { BaseRepository } from '@/repositories/BaseRepository';
import { RoleConfig } from '@/types';

export class RoleRepository extends BaseRepository<RoleConfig> {
  constructor() {
    super('roles');
  }

  async findByGuildId(guildId: string): Promise<RoleConfig | undefined> {
    return this.findById(guildId);
  }
}

export const roleRepository = new RoleRepository();
