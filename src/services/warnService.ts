import { getWarnings, saveWarnings } from "../database/warningDatabase.js";
import crypto from "node:crypto";

interface CreateWarningInput {
  userId: string;
  moderatorId: string;
  reason: string;
}

export async function createWarning(input: CreateWarningInput) {
  const warnings = await getWarnings();

  warnings.push({
    id: crypto.randomUUID(),
    userId: input.userId,
    moderatorId: input.moderatorId,
    reason: input.reason,
    createdAt: new Date().toISOString(),
  });

  await saveWarnings(warnings);
}

export async function getUserWarnings(userId: string) {
  const warnings = await getWarnings();

  return warnings.filter((warning: any) => warning.userId === userId);
}

export async function removeWarning(warningId: string) {
  const warnings = await getWarnings();

  const filteredWarnings = warnings.filter(
    (warning: any) => warning.id !== warningId,
  );

  const warningRemoved = filteredWarnings.length !== warnings.length;

  if (!warningRemoved) {
    return false;
  }

  await saveWarnings(filteredWarnings);

  return true;
}
