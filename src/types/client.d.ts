import { Collection } from 'discord.js';
import { Command } from '@/types/command';

declare module 'discord.js' {
  interface Client {
    commands: Collection<string, Command>;
  }
}

export {};
