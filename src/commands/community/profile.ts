import { SlashCommandBuilder } from 'discord.js';
import { defineCommand } from '@/types';
import { userService } from '@/services';
import { EmbedFactory, levelProgress } from '@/utils';

export default defineCommand({
  category: 'community',
  guildOnly: true,
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View your or another member profile and progression')
    .addUserOption((option) =>
      option.setName('user').setDescription('User to view').setRequired(false),
    ),

  async execute(interaction) {
    const user = interaction.options.getUser('user') ?? interaction.user;
    const profile = await userService.getOrCreateProfile(user.id, interaction.guild!.id);
    const xpToNext = userService.getXpToNextLevel(profile);
    const progress = levelProgress(profile.xp, profile.level);

    const embed = EmbedFactory.userProfile(user, [
      { name: 'Level', value: `${profile.level}`, inline: true },
      { name: 'XP', value: `${profile.xp}`, inline: true },
      { name: 'Next Level', value: `${xpToNext} XP (${progress}%)`, inline: true },
      { name: 'Coins', value: `${profile.coins} 🪙`, inline: true },
      { name: 'Cultivation', value: profile.cultivationStage, inline: true },
      { name: 'Messages', value: `${profile.messageCount}`, inline: true },
      { name: 'Achievements', value: `${profile.achievements.length}`, inline: true },
      { name: 'Quests Completed', value: `${profile.completedTasks.length}`, inline: true },
    ]);

    await interaction.reply({ embeds: [embed] });
  },
});
