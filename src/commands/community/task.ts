import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from '@/types';
import { taskService } from '@/services';
import { EmbedFactory } from '@/utils';

export default defineCommand({
  category: 'community',
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('task')
    .setDescription('View and complete server quests/tasks')
    .addSubcommand((sub) => sub.setName('list').setDescription('List available quests'))
    .addSubcommand((sub) =>
      sub
        .setName('complete')
        .setDescription('Complete a quest by ID')
        .addStringOption((option) =>
          option.setName('id').setDescription('Quest ID').setRequired(true),
        ),
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'list') {
      const { available, completed } = await taskService.getUserProgress(
        interaction.user.id,
        interaction.guild!.id,
      );

      const embed = EmbedFactory.info('📜 Available Quests');

      if (available.length === 0) {
        embed.setDescription('No quests available right now. Check back later!');
      } else {
        embed.setDescription(
          available
            .map(
              (t) =>
                `**${t.name}** (\`${t.id}\`)\n${t.description}\nReward: ${t.xpReward} XP, ${t.coinReward} coins`,
            )
            .join('\n\n'),
        );
      }

      embed.addFields({ name: 'Completed', value: `${completed.length} quest(s)` });
      await interaction.reply({ embeds: [embed] });
      return;
    }

    const taskId = interaction.options.getString('id', true);
    const task = await taskService.completeTask(
      interaction.user.id,
      interaction.guild!.id,
      taskId,
    );

    await interaction.reply({
      embeds: [
        EmbedFactory.success(
          'Quest Completed!',
          `You completed **${task.name}** and earned ${task.xpReward} XP and ${task.coinReward} coins.`,
        ),
      ],
    });
  },
});
