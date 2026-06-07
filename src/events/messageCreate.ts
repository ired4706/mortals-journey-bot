import type { Message } from "discord.js";
import { WARNED_WORDS } from "../config/automod.js";
import { processMessageActivity } from "../services/activityService.js";
import { syncLevelRoles } from "../services/levelRoleService.js";

export function createMessageCreateEvent() {
  return {
    async execute(message: Message) {
      // Ignore bots
      if (message.author.bot) {
        return;
      }

      // Ignore messages without member
      if (!message.member) {
        return;
      }

      // Basic automod
      const content = message.content.toLowerCase();

      const hasBadWord = WARNED_WORDS.some((word) => content.includes(word));

      if (hasBadWord) {
        await message.delete();

        if (message.channel.isSendable()) {
          await message.channel.send({
            content: `⚠ ${message.author}, your message contained inappropriate language.`,
          });
        }

        return;
      }

      // Activity progression
      const { profile, leveledUp } = await processMessageActivity(
        message.author.id,
      );

      // Sync level roles
      await syncLevelRoles(message.member, profile.level);

      // Level up message
      if (leveledUp && message.channel.isSendable()) {
        await message.channel.send({
          content: `🎉 ${message.author} reached level ${profile.level}!`,
        });
      }
    },
  };
}
