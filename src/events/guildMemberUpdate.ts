import type { GuildMember, PartialGuildMember } from "discord.js";
import { sendLog } from "../services/modLogService.js";
import { LOG_CHANNELS } from "../config/logs.js";

export function createGuildMemberUpdateEvent() {
  return {
    async execute(
      oldMember: GuildMember | PartialGuildMember,
      newMember: GuildMember,
    ) {
      if (oldMember.partial) {
        return;
      }

      // Nickname change
      if (oldMember.nickname !== newMember.nickname) {
        await sendLog({
          client: newMember.client,
          channelId: LOG_CHANNELS.member,
          title: "📝 Nickname Updated",
          description:
            `User: ${newMember}\n` +
            `Old Nickname: ${oldMember.nickname ?? "None"}\n` +
            `New Nickname: ${newMember.nickname ?? "None"}`,
        });
      }

      // Role changes
      const addedRoles = newMember.roles.cache.filter(
        (role) => !oldMember.roles.cache.has(role.id),
      );

      const removedRoles = oldMember.roles.cache.filter(
        (role) => !newMember.roles.cache.has(role.id),
      );

      if (addedRoles.size > 0) {
        await sendLog({
          client: newMember.client,

          channelId: LOG_CHANNELS.member,

          title: "🎭 Roles Added",

          description:
            `User: ${newMember}\n` +
            `Roles: ${addedRoles.map((role) => role).join(", ")}`,
        });
      }

      if (removedRoles.size > 0) {
        await sendLog({
          client: newMember.client,

          channelId: LOG_CHANNELS.member,

          title: "🎭 Roles Removed",

          description:
            `User: ${newMember}\n` +
            `Roles: ${removedRoles.map((role) => role).join(", ")}`,
        });
      }
    },
  };
}
