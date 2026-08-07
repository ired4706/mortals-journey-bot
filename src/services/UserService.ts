import { userRepository } from '@/repositories/UserRepository';
import { configRepository } from '@/repositories/ConfigRepository';
import { achievementRepository } from '@/repositories/AchievementRepository';
import { UserProfile } from '@/types';
import { levelFromXp, xpForLevel } from '@/utils';

const DEFAULT_PROFILE = (userId: string, guildId: string): UserProfile => ({
  userId,
  guildId,
  xp: 0,
  level: 0,
  coins: 0,
  cultivationStage: 'Mortal',
  achievements: [],
  completedTasks: [],
  messageCount: 0,
  lastActive: new Date().toISOString(),
  createdAt: new Date().toISOString(),
});

export class UserService {
  async getOrCreateProfile(userId: string, guildId: string): Promise<UserProfile> {
    const existing = await userRepository.findByUserAndGuild({ userId, guildId });
    if (existing) return existing;

    const profile = DEFAULT_PROFILE(userId, guildId);
    return userRepository.saveProfile(profile);
  }

  async addXp(userId: string, guildId: string, amount: number): Promise<{ profile: UserProfile; leveledUp: boolean }> {
    const profile = await this.getOrCreateProfile(userId, guildId);
    const previousLevel = profile.level;
    profile.xp += amount;
    profile.level = levelFromXp(profile.xp);
    profile.lastActive = new Date().toISOString();

    const leveledUp = profile.level > previousLevel;
    await userRepository.saveProfile(profile);

    return { profile, leveledUp };
  }

  async trackMessage(userId: string, guildId: string): Promise<{ profile: UserProfile; leveledUp: boolean } | null> {
    const config = await configRepository.get();
    const profile = await this.getOrCreateProfile(userId, guildId);

    profile.messageCount += 1;
    profile.lastActive = new Date().toISOString();
    await userRepository.saveProfile(profile);

    return this.addXp(userId, guildId, config.defaultXpPerMessage);
  }

  async claimDailyReward(userId: string, guildId: string): Promise<{ profile: UserProfile; reward: number } | null> {
    const profile = await this.getOrCreateProfile(userId, guildId);
    const today = new Date().toISOString().split('T')[0];

    if (profile.dailyRewardLastClaim === today) {
      return null;
    }

    const reward = 50 + profile.level * 10;
    profile.coins += reward;
    profile.dailyRewardLastClaim = today;
    await userRepository.saveProfile(profile);

    return { profile, reward };
  }

  async grantAchievement(userId: string, guildId: string, achievementId: string): Promise<boolean> {
    const profile = await this.getOrCreateProfile(userId, guildId);
    if (profile.achievements.includes(achievementId)) return false;

    const achievement = await achievementRepository.findById(achievementId);
    if (!achievement) return false;

    profile.achievements.push(achievementId);
    profile.xp += achievement.xpReward;
    profile.coins += achievement.coinReward;
    profile.level = levelFromXp(profile.xp);
    await userRepository.saveProfile(profile);

    return true;
  }

  getXpToNextLevel(profile: UserProfile): number {
    return xpForLevel(profile.level + 1) - profile.xp;
  }
}

export const userService = new UserService();
