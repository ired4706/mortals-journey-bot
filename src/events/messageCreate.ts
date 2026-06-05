import type { Message } from "discord.js";
import { WARNED_WORDS } from "../config/automod.js";

export function createMessageCreateEvent() {
  return {
    async execute(message: Message) {
      if (message.author.bot) {
        return;
      }

      const content = message.content.toLowerCase();

      const hasBadWord = WARNED_WORDS.some((word) => content.includes(word));

      if (!hasBadWord) {
        return;
      }

      await message.delete();

      if (!message.channel.isSendable()) {
        return;
      }

      await message.channel.send({
        content: `⚠ ${message.author}, your message contained inappropriate language.`,
      });
    },
  };
}
