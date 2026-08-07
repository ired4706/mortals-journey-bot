import {
  createWarning as createWarningRecord,
  getWarnings,
  deleteWarning,
} from "../database/warningDatabase.js";

interface CreateWarningInput {
  guildId: string;
  userId: string;
  moderatorId: string;
  reason: string;
}

export async function createWarning(input: CreateWarningInput) {
  await createWarningRecord(
    input.guildId,
    input.userId,
    input.moderatorId,
    input.reason,
  );
}

export async function getUserWarnings(guildId: string, userId: string) {
  return await getWarnings(guildId, userId);
}

export async function removeWarning(warningId: number) {
  await deleteWarning(warningId);

  return true;
}
