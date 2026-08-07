import { BaseRepository } from '@/repositories/BaseRepository';
import { Achievement } from '@/types';

export class AchievementRepository extends BaseRepository<Achievement> {
  constructor() {
    super('achievements');
  }
}

export const achievementRepository = new AchievementRepository();
