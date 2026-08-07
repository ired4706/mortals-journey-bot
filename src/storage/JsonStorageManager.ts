/**
 * JSON Storage Manager
 *
 * Centralized async file I/O with in-memory caching and debounced writes.
 * Commands and events must NEVER read/write JSON directly — always go through repositories.
 *
 * MongoDB migration path:
 * - Replace JsonStorageManager with MongoStorageManager implementing the same interface
 * - Repositories stay unchanged; only swap the storage adapter in the DI container (services/index.ts)
 * - Cache layer can become Redis; write queue maps to MongoDB bulkWrite with retry logic
 */
import fs from 'fs/promises';
import path from 'path';
import { config } from '@/config';
import { logger } from '@/utils/logger';

export type CollectionName =
  | 'users'
  | 'guilds'
  | 'achievements'
  | 'tasks'
  | 'warnings'
  | 'roles'
  | 'config';

const COLLECTION_FILES: Record<CollectionName, string> = {
  users: 'users.json',
  guilds: 'guilds.json',
  achievements: 'achievements.json',
  tasks: 'tasks.json',
  warnings: 'warnings.json',
  roles: 'roles.json',
  config: 'config.json',
};

const DEFAULT_DATA: Record<CollectionName, unknown> = {
  users: {},
  guilds: {},
  achievements: {},
  tasks: {},
  warnings: {},
  roles: {},
  config: {
    version: '1.0.0',
    maintenanceMode: false,
    defaultXpPerMessage: 15,
    defaultXpCooldown: 60,
    maxWarningsBeforeAction: 3,
  },
};

function isMissingFileError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: string }).code === 'ENOENT'
  );
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export class JsonStorageManager {
  private cache = new Map<CollectionName, Record<string, unknown>>();
  private writeTimers = new Map<CollectionName, ReturnType<typeof setTimeout>>();
  private readonly debounceMs: number;
  private initialized = false;

  constructor(
    private readonly dataDir: string = config.dataDir,
    debounceMs = 500,
  ) {
    this.debounceMs = debounceMs;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    await fs.mkdir(this.dataDir, { recursive: true });

    for (const [collection, filename] of Object.entries(COLLECTION_FILES)) {
      const filePath = path.join(this.dataDir, filename);
      try {
        const raw = await fs.readFile(filePath, 'utf-8');
        this.cache.set(collection as CollectionName, JSON.parse(raw) as Record<string, unknown>);
      } catch (error) {
        if (isMissingFileError(error)) {
          const defaultData = DEFAULT_DATA[collection as CollectionName] as Record<string, unknown>;
          this.cache.set(collection as CollectionName, cloneJson(defaultData));
          await this.writeImmediate(collection as CollectionName);
          logger.info(`Created default storage file: ${filename}`);
        } else {
          throw error;
        }
      }
    }

    this.initialized = true;
    logger.info('JSON storage initialized');
  }

  async getCollection<T extends Record<string, unknown>>(name: CollectionName): Promise<T> {
    await this.initialize();
    return (this.cache.get(name) ?? {}) as T;
  }

  async get<T>(collection: CollectionName, key: string): Promise<T | undefined> {
    const data = await this.getCollection(collection);
    return data[key] as T | undefined;
  }

  async set(collection: CollectionName, key: string, value: unknown): Promise<void> {
    await this.initialize();
    const data = this.cache.get(collection)!;
    data[key] = value;
    this.scheduleWrite(collection);
  }

  async delete(collection: CollectionName, key: string): Promise<boolean> {
    await this.initialize();
    const data = this.cache.get(collection)!;
    if (!(key in data)) return false;
    delete data[key];
    this.scheduleWrite(collection);
    return true;
  }

  /** Replace an entire collection document (used for single-document files like config.json) */
  async replaceDocument(collection: CollectionName, document: Record<string, unknown>): Promise<void> {
    await this.initialize();
    this.cache.set(collection, cloneJson(document));
    this.scheduleWrite(collection);
  }

  async find<T>(
    collection: CollectionName,
    predicate: (item: T, key: string) => boolean,
  ): Promise<T[]> {
    const data = await this.getCollection(collection);
    return Object.entries(data)
      .filter(([key, item]) => predicate(item as T, key))
      .map(([, item]) => item as T);
  }

  /** Force flush all pending writes — call on shutdown */
  async flush(): Promise<void> {
    const collections = [...this.writeTimers.keys()];
    for (const timer of this.writeTimers.values()) {
      clearTimeout(timer);
    }
    this.writeTimers.clear();
    await Promise.all(collections.map((c) => this.writeImmediate(c)));
  }

  private scheduleWrite(collection: CollectionName): void {
    const existing = this.writeTimers.get(collection);
    if (existing) clearTimeout(existing);

    this.writeTimers.set(
      collection,
      setTimeout(() => {
        this.writeImmediate(collection).catch((err) =>
          logger.error(`Failed to write ${collection}.json`, err),
        );
        this.writeTimers.delete(collection);
      }, this.debounceMs),
    );
  }

  private async writeImmediate(collection: CollectionName): Promise<void> {
    const data = this.cache.get(collection) ?? {};
    const filePath = path.join(this.dataDir, COLLECTION_FILES[collection]);
    const tempPath = `${filePath}.tmp`;
    const content = JSON.stringify(data, null, 2);

    await fs.writeFile(tempPath, content, 'utf-8');
    await fs.rename(tempPath, filePath);
  }
}

/** Singleton storage instance — swap implementation here for MongoDB */
export const storage = new JsonStorageManager();
