import { BaseRepository } from '@/repositories/BaseRepository';
import { UserProfile, userKey, UserKey } from '@/types';

export class UserRepository extends BaseRepository<UserProfile> {
  constructor() {
    super('users');
  }

  async findByUserAndGuild({ userId, guildId }: UserKey): Promise<UserProfile | undefined> {
    return this.findById(userKey({ userId, guildId }));
  }

  async saveProfile(profile: UserProfile): Promise<UserProfile> {
    return this.save(userKey(profile), profile);
  }
}

export const userRepository = new UserRepository();
