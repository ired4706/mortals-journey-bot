import { db } from "./database.js";

export async function getProfiles() {
  return await db.all(`
    SELECT *
    FROM user_profiles
  `);
}

export async function getProfile(guildId: string, userId: string) {
  return await db.get(
    `
    SELECT *
    FROM user_profiles
    WHERE guild_id = ?
      AND user_id = ?
    `,
    [guildId, userId],
  );
}

export async function createProfile(guildId: string, userId: string) {
  await db.run(
    `
    INSERT INTO user_profiles (
      guild_id,
      user_id
    )
    VALUES (?, ?)
    `,
    [guildId, userId],
  );

  return getProfile(guildId, userId);
}

export async function updateProfile(
  guildId: string,
  userId: string,
  updates: {
    message_count?: number;
    exp?: number;
    level?: number;
    spirit_stones?: number;
    last_exp_at?: number;
  },
) {
  const profile = await getProfile(guildId, userId);

  if (!profile) {
    return null;
  }

  await db.run(
    `
    UPDATE user_profiles
    SET
      message_count = ?,
      exp = ?,
      level = ?,
      spirit_stones = ?,
      last_exp_at = ?
    WHERE guild_id = ?
      AND user_id = ?
    `,
    [
      updates.message_count ?? profile.message_count,
      updates.exp ?? profile.exp,
      updates.level ?? profile.level,
      updates.spirit_stones ?? profile.spirit_stones,
      updates.last_exp_at ?? profile.last_exp_at,
      guildId,
      userId,
    ],
  );

  return getProfile(guildId, userId);
}
