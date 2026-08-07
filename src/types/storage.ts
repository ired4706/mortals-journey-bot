/** User progression and profile data stored per guild */
export interface UserProfile {
  userId: string;
  guildId: string;
  xp: number;
  level: number;
  coins: number;
  cultivationStage: string;
  achievements: string[];
  completedTasks: string[];
  dailyRewardLastClaim?: string;
  messageCount: number;
  lastActive: string;
  createdAt: string;
}

/** Guild-specific configuration and settings */
export interface GuildSettings {
  guildId: string;
  prefix: string;
  autoRoleIds: string[];
  welcomeChannelId?: string;
  welcomeMessage?: string;
  logChannelId?: string;
  modRoleIds: string[];
  muteRoleId?: string;
  levelUpChannelId?: string;
  autoModEnabled: boolean;
  autoModSpamThreshold: number;
  reactionRoles: ReactionRoleMapping[];
  createdAt: string;
  updatedAt: string;
}

export interface ReactionRoleMapping {
  messageId: string;
  channelId: string;
  emoji: string;
  roleId: string;
}

/** Achievement definition */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
  coinReward: number;
  hidden: boolean;
}

/** Quest/task definition */
export interface Task {
  id: string;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'story' | 'event';
  xpReward: number;
  coinReward: number;
  requirement: TaskRequirement;
  active: boolean;
}

export interface TaskRequirement {
  type: 'messages' | 'reactions' | 'voice_minutes' | 'custom';
  count: number;
}

/** Moderation warning record */
export interface Warning {
  id: string;
  guildId: string;
  userId: string;
  moderatorId: string;
  reason: string;
  createdAt: string;
}

/** Role configuration for auto-assign and reaction roles */
export interface RoleConfig {
  guildId: string;
  autoRoles: string[];
  reactionRoles: ReactionRoleMapping[];
  muteRoleId?: string;
}

/** Bot-wide configuration */
export interface BotStorageConfig {
  version: string;
  maintenanceMode: boolean;
  defaultXpPerMessage: number;
  defaultXpCooldown: number;
  maxWarningsBeforeAction: number;
}

/** Generic keyed storage wrapper used by JSON files */
export interface StorageDocument<T> {
  [key: string]: T;
}

export interface UserKey {
  userId: string;
  guildId: string;
}

export function userKey({ userId, guildId }: UserKey): string {
  return `${guildId}:${userId}`;
}
