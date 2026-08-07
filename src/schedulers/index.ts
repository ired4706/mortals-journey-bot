/**
 * Scheduled jobs foundation — wire up node-cron or similar for daily resets,
 * quest rotation, leaderboard snapshots, etc.
 */
import { logger } from '@/utils';

export class Scheduler {
  private intervals: ReturnType<typeof setInterval>[] = [];

  /** Register a recurring job (interval in ms) */
  register(name: string, intervalMs: number, job: () => Promise<void>): void {
    const id = setInterval(async () => {
      try {
        await job();
      } catch (error) {
        logger.error(`Scheduler job "${name}" failed`, { job: name }, error);
      }
    }, intervalMs);

    this.intervals.push(id);
    logger.debug(`Registered scheduler: ${name} (every ${intervalMs}ms)`);
  }

  stopAll(): void {
    for (const id of this.intervals) {
      clearInterval(id);
    }
    this.intervals = [];
  }
}

export const scheduler = new Scheduler();

/** Example: flush storage every 5 minutes as a safety net */
export function registerDefaultJobs(): void {
  scheduler.register('storage-flush', 5 * 60 * 1000, async () => {
    const { storage } = await import('@/storage');
    await storage.flush();
  });
}
