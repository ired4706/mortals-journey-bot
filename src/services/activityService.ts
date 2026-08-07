import {
  getProfile,
  createProfile,
  updateProfile,
} from "../database/userProfileDatabase.js";

import {
  EXP_COOLDOWN,
  MIN_EXP_GAIN,
  MAX_EXP_GAIN,
  MIN_STONE_GAIN,
  MAX_STONE_GAIN,
} from "../config/progression.js";

import { getRequiredExp } from "./levelService.js";

export async function processMessageActivity(guildId: string, userId: string) {
  let profile = await getProfile(guildId, userId);

  if (!profile) {
    profile = await createProfile(guildId, userId);
  }

  const now = Date.now();

  const canGainExp = now - profile.last_exp_at >= EXP_COOLDOWN;

  let leveledUp = false;

  let messageCount = profile.message_count + 1;

  let exp = profile.exp;

  let level = profile.level;

  let spiritStones = profile.spirit_stones;

  let lastExpAt = profile.last_exp_at;

  const gainedExp =
    Math.floor(Math.random() * (MAX_EXP_GAIN - MIN_EXP_GAIN + 1)) +
    MIN_EXP_GAIN;

  const gainedStones =
    Math.floor(Math.random() * (MAX_STONE_GAIN - MIN_STONE_GAIN + 1)) +
    MIN_STONE_GAIN;

  if (canGainExp) {
    exp += gainedExp;
    spiritStones += gainedStones;
    lastExpAt = now;

    const requiredExp = getRequiredExp(level);

    if (exp >= requiredExp) {
      level += 1;
      exp -= requiredExp;
      leveledUp = true;
    }
  }

  profile = await updateProfile(guildId, userId, {
    message_count: messageCount,
    exp,
    level,
    spirit_stones: spiritStones,
    last_exp_at: lastExpAt,
  });

  return {
    profile,
    leveledUp,
    gainedExp,
    gainedStones,
  };
}

export async function incrementMessageCount(guildId: string, userId: string) {
  let profile = await getProfile(guildId, userId);

  if (!profile) {
    profile = await createProfile(guildId, userId);
  }

  return await updateProfile(guildId, userId, {
    message_count: profile.message_count + 1,
  });
}
