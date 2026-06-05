import type { GuildMember } from "discord.js";
import { COMMAND_PERMISSIONS } from "../config/permissions.js";

export function hasCommandPermission(member: GuildMember, commandName: string) {
  const allowedRoles =
    COMMAND_PERMISSIONS[commandName as keyof typeof COMMAND_PERMISSIONS];

  if (!allowedRoles) {
    return false;
  }

  return allowedRoles.some((roleId) => member.roles.cache.has(roleId));
}
