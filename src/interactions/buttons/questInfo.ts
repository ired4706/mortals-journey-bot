import { MessageFlags } from 'discord.js';
import { ButtonHandlerDefinition } from '@/types';
import { EmbedFactory } from '@/utils';

const handler: ButtonHandlerDefinition = {
  customId: /^quest_info_(.+)$/,
  async execute(interaction) {
    const taskId = interaction.customId.replace('quest_info_', '');
    const { taskService } = await import('@/services');
    const task = await taskService.getTask(taskId);

    if (!task) {
      await interaction.reply({
        embeds: [EmbedFactory.error('Not Found', 'Quest not found.')],
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.reply({
      embeds: [
        EmbedFactory.info(task.name, task.description).addFields(
          { name: 'XP Reward', value: `${task.xpReward}`, inline: true },
          { name: 'Coin Reward', value: `${task.coinReward}`, inline: true },
        ),
      ],
      flags: MessageFlags.Ephemeral,
    });
  },
};

export default handler;
