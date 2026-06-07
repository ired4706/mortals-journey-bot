import type { GuildMember } from "discord.js";
import { COMMAND_PERMISSIONS } from "../config/permissions.js";

const COMMAND_ALIASES = {
  ava: "avatar",
  bal: "balance",
  lb: "leaderboard",
  ui: "userinfo",
  si: "serverinfo",
  ri: "roleinfo",
} as const;

export function hasCommandPermission(member: GuildMember, commandName: string) {
  const resolvedCommandName =
    COMMAND_ALIASES[commandName as keyof typeof COMMAND_ALIASES] ?? commandName;

  const allowedRoles =
    COMMAND_PERMISSIONS[
      resolvedCommandName as keyof typeof COMMAND_PERMISSIONS
    ];

  if (!allowedRoles) {
    return false;
  }

  if (allowedRoles.length === 0) {
    return true;
  }

  return allowedRoles.some((roleId) => member.roles.cache.has(roleId));
}
