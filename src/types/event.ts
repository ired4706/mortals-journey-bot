/** Domain folders under src/events/ — used for organization only */
export type EventDomain =
  | 'client'
  | 'interactions'
  | 'moderation'
  | 'community'
  | 'automations'
  | 'tracking';

export interface BotEvent<
  K extends keyof import('discord.js').ClientEvents = keyof import('discord.js').ClientEvents,
> {
  name: K;
  once?: boolean;
  /** Optional domain label — inferred from folder path by the loader when omitted */
  domain?: EventDomain;
  execute: (...args: import('discord.js').ClientEvents[K]) => void | Promise<void>;
}

/** @deprecated Alias kept for existing imports — prefer BotEvent */
export type Event<K extends keyof import('discord.js').ClientEvents = keyof import('discord.js').ClientEvents> =
  BotEvent<K>;
