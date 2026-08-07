/**
 * Base repository — abstracts storage access for a single collection.
 *
 * When migrating to MongoDB, create MongoRepository<T> with the same public API:
 *   findById, findAll, findWhere, save, delete
 * Repositories extending BaseRepository need only change their constructor injection.
 */
import { CollectionName, storage } from '@/storage';

export abstract class BaseRepository<T extends object> {
  constructor(protected readonly collection: CollectionName) {}

  async findById(id: string): Promise<T | undefined> {
    return storage.get<T>(this.collection, id);
  }

  async findAll(): Promise<T[]> {
    const data = await storage.getCollection<Record<string, T>>(this.collection);
    return Object.values(data);
  }

  async findWhere(predicate: (item: T, key: string) => boolean): Promise<T[]> {
    return storage.find<T>(this.collection, predicate);
  }

  async save(id: string, entity: T): Promise<T> {
    await storage.set(this.collection, id, entity);
    return entity;
  }

  async delete(id: string): Promise<boolean> {
    return storage.delete(this.collection, id);
  }
}
