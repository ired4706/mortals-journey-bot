/**
 * In-memory cooldown manager for commands, triggers, and interactions.
 * For multi-instance deployments, replace with Redis-backed cooldown store.
 */
class CooldownManager {
  private cooldowns = new Map<string, number>();

  /** Returns remaining cooldown in seconds, or 0 if ready */
  getRemaining(key: string): number {
    const expiresAt = this.cooldowns.get(key);
    if (!expiresAt) return 0;
    const remaining = Math.ceil((expiresAt - Date.now()) / 1000);
    if (remaining <= 0) {
      this.cooldowns.delete(key);
      return 0;
    }
    return remaining;
  }

  set(key: string, seconds: number): void {
    this.cooldowns.set(key, Date.now() + seconds * 1000);
  }

  isOnCooldown(key: string): boolean {
    return this.getRemaining(key) > 0;
  }

  /** Build a cooldown key for slash commands */
  commandKey(userId: string, commandName: string): string {
    return `cmd:${commandName}:${userId}`;
  }
}

export const cooldownManager = new CooldownManager();
