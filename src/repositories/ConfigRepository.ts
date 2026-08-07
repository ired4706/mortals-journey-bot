import { BotStorageConfig } from '@/types';
import { storage } from '@/storage';

/**
 * Config is stored as a flat JSON document (not keyed entries).
 */
export class ConfigRepository {
  async get(): Promise<BotStorageConfig> {
    const data = await storage.getCollection('config');
    return data as unknown as BotStorageConfig;
  }

  async update(partial: Partial<BotStorageConfig>): Promise<BotStorageConfig> {
    const current = await this.get();
    const updated = { ...current, ...partial };
    await storage.replaceDocument('config', updated as unknown as Record<string, unknown>);
    return updated;
  }
}

export const configRepository = new ConfigRepository();
