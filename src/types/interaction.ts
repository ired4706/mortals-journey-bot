import {
  ButtonInteraction,
  ModalSubmitInteraction,
  StringSelectMenuInteraction,
} from 'discord.js';

/** Shared shape for dynamically loaded component handlers */
export interface InteractionHandlerDefinition<T> {
  customId: string | RegExp;
  execute: (interaction: T) => Promise<void>;
}

export type ButtonHandlerDefinition = InteractionHandlerDefinition<ButtonInteraction>;
export type SelectMenuHandlerDefinition = InteractionHandlerDefinition<StringSelectMenuInteraction>;
export type ModalHandlerDefinition = InteractionHandlerDefinition<ModalSubmitInteraction>;

/** @deprecated Use ButtonHandlerDefinition */
export type ButtonHandler = ButtonHandlerDefinition;

/** @deprecated Use SelectMenuHandlerDefinition */
export type SelectMenuHandler = SelectMenuHandlerDefinition;

/** @deprecated Use ModalHandlerDefinition */
export type ModalHandler = ModalHandlerDefinition;

export interface MessageTrigger {
  pattern: string | RegExp;
  cooldown?: number;
  execute: (message: import('discord.js').Message) => Promise<void>;
}
