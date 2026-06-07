import { getProfiles, saveProfiles } from "../database/userProfileDatabase.js";
import {
  EXP_COOLDOWN,
  MIN_EXP_GAIN,
  MAX_EXP_GAIN,
  MIN_STONE_GAIN,
  MAX_STONE_GAIN,
} from "../config/progression.js";

import { getRequiredExp } from "./levelService.js";

interface UserProfile {
  userId: string;
  messageCount: number;
  exp: number;
  level: number;
  lastExpAt: number;
  spiritStones: number;
}

export async function processMessageActivity(userId: string) {
  const profiles = await getProfiles();

  let profile = profiles.find(
    (profile: UserProfile) => profile.userId === userId,
  );

  if (!profile) {
    profile = {
      userId,
      messageCount: 0,
      exp: 0,
      level: 1,
      lastExpAt: 0,
      spiritStones: 0,
    };

    profiles.push(profile);
  }

  profile.messageCount += 1;

  const now = Date.now();

  const canGainExp = now - profile.lastExpAt >= EXP_COOLDOWN;

  let leveledUp = false;

  const gainedExp =
    Math.floor(Math.random() * (MAX_EXP_GAIN - MIN_EXP_GAIN + 1)) +
    MIN_EXP_GAIN;

  const gainedStones =
    Math.floor(Math.random() * (MAX_STONE_GAIN - MIN_STONE_GAIN + 1)) +
    MIN_STONE_GAIN;
  
  if (canGainExp) {
    profile.exp += gainedExp;
    profile.spiritStones += gainedStones;
    profile.lastExpAt = now;

    const requiredExp = getRequiredExp(profile.level);

    if (profile.exp >= requiredExp) {
      profile.level += 1;
      profile.exp -= requiredExp;
      leveledUp = true;
    }
  }

  await saveProfiles(profiles);

  return {
    profile,
    leveledUp,
    gainedExp,
    gainedStones,
  };
}

export async function incrementMessageCount(userId: string) {
  const profiles = await getProfiles();

  let profile = profiles.find(
    (profile: UserProfile) => profile.userId === userId,
  );

  if (!profile) {
    profile = {
      userId,
      messageCount: 0,
    };

    profiles.push(profile);
  }

  profile.messageCount += 1;

  await saveProfiles(profiles);

  return profile;
}
