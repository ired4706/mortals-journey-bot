import { achievementRepository } from '@/repositories/AchievementRepository';
import { Achievement } from '@/types';

export class AchievementService {
  async getAll(): Promise<Achievement[]> {
    return achievementRepository.findAll();
  }

  async getById(id: string): Promise<Achievement | undefined> {
    return achievementRepository.findById(id);
  }

  async seedDefaults(): Promise<void> {
    const defaults: Achievement[] = [
      {
        id: 'first_steps',
        name: 'First Steps',
        description: 'Send your first message in the server.',
        icon: '🌱',
        xpReward: 25,
        coinReward: 10,
        hidden: false,
      },
      {
        id: 'quest_starter',
        name: 'Quest Starter',
        description: 'Complete your first quest.',
        icon: '📜',
        xpReward: 50,
        coinReward: 25,
        hidden: false,
      },
      {
        id: 'cultivator',
        name: 'Aspiring Cultivator',
        description: 'Reach cultivation stage breakthrough (Level 10).',
        icon: '⚡',
        xpReward: 200,
        coinReward: 100,
        hidden: false,
      },
    ];

    for (const achievement of defaults) {
      const existing = await achievementRepository.findById(achievement.id);
      if (!existing) {
        await achievementRepository.save(achievement.id, achievement);
      }
    }
  }
}

export const achievementService = new AchievementService();
