import { db } from "./database.js";

export async function getWarnings(guildId: string, userId?: string) {
  if (userId) {
    return await db.all(
      `
      SELECT *
      FROM warnings
      WHERE guild_id = ?
        AND user_id = ?
      ORDER BY created_at DESC
      `,
      [guildId, userId],
    );
  }

  return await db.all(
    `
    SELECT *
    FROM warnings
    WHERE guild_id = ?
    ORDER BY created_at DESC
    `,
    [guildId],
  );
}

export async function createWarning(
  guildId: string,
  userId: string,
  moderatorId: string,
  reason: string,
) {
  await db.run(
    `
    INSERT INTO warnings (
      guild_id,
      user_id,
      moderator_id,
      reason,
      created_at
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [guildId, userId, moderatorId, reason, Date.now()],
  );
}

export async function deleteWarning(warningId: number) {
  await db.run(
    `
    DELETE FROM warnings
    WHERE id = ?
    `,
    [warningId],
  );
}
