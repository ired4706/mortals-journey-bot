import { Message } from 'discord.js';
import { MessageTrigger } from '@/types';
import { EmbedFactory, cooldownManager } from '@/utils';

const triggers: MessageTrigger[] = [
  {
    pattern: /^!daily$/i,
    cooldown: 86400,
    async execute(message) {
      const { userService } = await import('@/services');
      if (!message.guild) return;

      const result = await userService.claimDailyReward(message.author.id, message.guild.id);
      if (!result) {
        await message.reply({ embeds: [EmbedFactory.warn('Daily Reward', 'You already claimed your daily reward today.')] });
        return;
      }

      await message.reply({
        embeds: [
          EmbedFactory.success(
            'Daily Reward Claimed!',
            `You received **${result.reward}** coins. Balance: ${result.profile.coins} 🪙`,
          ),
        ],
      });
    },
  },
  {
    pattern: /^!help$/i,
    async execute(message) {
      await message.reply({
        embeds: [
          EmbedFactory.info('Mortal Journey Bot', [
            '**Slash Commands:** `/ping`, `/profile`, `/task`, `/warn`, `/server`, `/avatar`',
            '**Chat Triggers:** `!daily`, `!help`',
            '**Progression:** Chat to earn XP, complete quests, unlock achievements.',
          ].join('\n')),
        ],
      });
    },
  },
];

export async function processMessageTriggers(message: Message): Promise<void> {
  for (const trigger of triggers) {
    const matches =
      trigger.pattern instanceof RegExp
        ? trigger.pattern.test(message.content)
        : message.content.trim().toLowerCase() === trigger.pattern.toLowerCase();

    if (!matches) continue;

    if (trigger.cooldown) {
      const key = `trigger:${trigger.pattern.toString()}:${message.author.id}`;
      if (cooldownManager.isOnCooldown(key)) continue;
      cooldownManager.set(key, trigger.cooldown);
    }

    await trigger.execute(message);
    break;
  }
}
