import { ActivityType } from 'discord.js';
import { Client } from '@/config/client';
import { Event } from '@/types';
import { storage } from '@/storage';
import { achievementService, moderationService } from '@/services';
import { taskRepository } from '@/repositories/TaskRepository';
import { logger } from '@/utils';

const event: Event<'clientReady'> = {
  name: 'clientReady',
  once: true,
  domain: 'client',
  async execute(client) {
    logger.info(`Logged in as ${client.user?.tag}`);
    logger.info(`Serving ${client.guilds.cache.size} guild(s)`);

    moderationService.setClient(client as Client);

    await storage.initialize();
    await achievementService.seedDefaults();
    await seedDefaultTasks();

    client.user?.setActivity('your journey | /profile', { type: ActivityType.Watching });
  },
};

async function seedDefaultTasks(): Promise<void> {
  const defaults = [
    {
      id: 'daily_greeting',
      name: 'Daily Greeting',
      description: 'Say hello in the general chat today.',
      type: 'daily' as const,
      xpReward: 30,
      coinReward: 15,
      requirement: { type: 'messages' as const, count: 1 },
      active: true,
    },
    {
      id: 'path_of_cultivation',
      name: 'Path of Cultivation',
      description: 'Reach level 5 on your profile.',
      type: 'story' as const,
      xpReward: 100,
      coinReward: 50,
      requirement: { type: 'custom' as const, count: 5 },
      active: true,
    },
  ];

  for (const task of defaults) {
    const existing = await taskRepository.findById(task.id);
    if (!existing) {
      await taskRepository.save(task.id, task);
    }
  }
}

export default event;
