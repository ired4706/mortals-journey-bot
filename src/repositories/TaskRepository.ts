import { BaseRepository } from '@/repositories/BaseRepository';
import { Task } from '@/types';

export class TaskRepository extends BaseRepository<Task> {
  constructor() {
    super('tasks');
  }

  async findActive(): Promise<Task[]> {
    return this.findWhere((task) => task.active);
  }
}

export const taskRepository = new TaskRepository();
