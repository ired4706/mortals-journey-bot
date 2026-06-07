import type { GuildMember } from "discord.js";
import { LEVEL_ROLES } from "../config/progression.js";

export async function syncLevelRoles(member: GuildMember, level: number) {
  const eligibleRole = LEVEL_ROLES.filter((role) => level >= role.level).sort(
    (a, b) => b.level - a.level,
  )[0];

  const progressionRoleIds = LEVEL_ROLES.map((role) => role.roleId);

  const rolesToRemove = progressionRoleIds.filter((roleId) =>
    member.roles.cache.has(roleId),
  );

  if (rolesToRemove.length > 0) {
    await member.roles.remove(rolesToRemove);
  }

  if (!eligibleRole) {
    return;
  }

  if (member.roles.cache.has(eligibleRole.roleId)) {
    return;
  }

  await member.roles.add(eligibleRole.roleId);
}
