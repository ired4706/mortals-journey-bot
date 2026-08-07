import { taskRepository } from '@/repositories/TaskRepository';
import { userRepository } from '@/repositories/UserRepository';
import { userService } from '@/services/UserService';
import { Task } from '@/types';
import { BotError } from '@/utils';

export class TaskService {
  async listActiveTasks(): Promise<Task[]> {
    return taskRepository.findActive();
  }

  async getTask(taskId: string): Promise<Task | undefined> {
    return taskRepository.findById(taskId);
  }

  async completeTask(userId: string, guildId: string, taskId: string): Promise<Task> {
    const task = await taskRepository.findById(taskId);
    if (!task || !task.active) {
      throw new BotError('Task not found', 'That task does not exist or is inactive.');
    }

    const profile = await userService.getOrCreateProfile(userId, guildId);
    if (profile.completedTasks.includes(taskId)) {
      throw new BotError('Task already completed', 'You have already completed this task.');
    }

    profile.completedTasks.push(taskId);
    profile.coins += task.coinReward;
    await userRepository.saveProfile(profile);
    await userService.addXp(userId, guildId, task.xpReward);

    return task;
  }

  async getUserProgress(userId: string, guildId: string): Promise<{ completed: string[]; available: Task[] }> {
    const profile = await userService.getOrCreateProfile(userId, guildId);
    const active = await this.listActiveTasks();
    const available = active.filter((t) => !profile.completedTasks.includes(t.id));

    return { completed: profile.completedTasks, available };
  }
}

export const taskService = new TaskService();
