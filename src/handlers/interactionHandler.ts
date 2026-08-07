import {
  ButtonInteraction,
  ModalSubmitInteraction,
  StringSelectMenuInteraction,
} from 'discord.js';
import {
  ButtonHandlerDefinition,
  ModalHandlerDefinition,
  SelectMenuHandlerDefinition,
} from '@/types';
import {
  handleInteractionError,
  handleUnknownInteraction,
} from '@/utils/errorHandler';
import { loadModule, logger, resolveSourceDir, walkSourceFiles } from '@/utils';
import path from 'path';
import { isHotReloadEnabled } from '@/utils/loadModule';
import { safeAsyncRethrow } from '@/utils/safeAsync';

type HandlerModule<T> = { default?: T; handler?: T };

const buttonHandlers: ButtonHandlerDefinition[] = [];
const selectHandlers: SelectMenuHandlerDefinition[] = [];
const modalHandlers: ModalHandlerDefinition[] = [];

function matchesCustomId(pattern: string | RegExp, customId: string): boolean {
  return pattern instanceof RegExp ? pattern.test(customId) : pattern === customId;
}

function findHandler<T extends { customId: string | RegExp }>(
  handlers: T[],
  customId: string,
): T | undefined {
  return handlers.find((h) => matchesCustomId(h.customId, customId));
}

async function dispatchInteraction<T extends { customId: string | RegExp; execute: (i: never) => Promise<void> }>(
  interaction: ButtonInteraction | StringSelectMenuInteraction | ModalSubmitInteraction,
  handlers: T[],
  label: string,
): Promise<void> {
  const handler = findHandler(handlers, interaction.customId);

  if (!handler) {
    await handleUnknownInteraction(interaction);
    return;
  }

  await safeAsyncRethrow(
    `${label} handler failed`,
    () => handler.execute(interaction as never),
    {
      interaction: label,
      customId: interaction.customId,
      userId: interaction.user.id,
      guildId: interaction.guildId ?? undefined,
    },
  ).catch((error) => handleInteractionError(interaction, error));
}

/** Load button/modal/select handlers from src/interactions/{type}/ */
export async function loadInteractions(): Promise<void> {
  buttonHandlers.length = 0;
  selectHandlers.length = 0;
  modalHandlers.length = 0;

  const root = resolveSourceDir('interactions');
  const hot = isHotReloadEnabled();

  await loadButtonHandlers(path.join(root, 'buttons'), hot);
  await loadSelectHandlers(path.join(root, 'selectMenus'), hot);
  await loadModalHandlers(path.join(root, 'modals'), hot);

  logger.info('Interaction handlers loaded', {
    buttons: buttonHandlers.length,
    selectMenus: selectHandlers.length,
    modals: modalHandlers.length,
  });
}

async function loadButtonHandlers(folder: string, hot: boolean): Promise<void> {
  for (const filePath of walkSourceFiles(folder)) {
    const imported = await loadModule<HandlerModule<ButtonHandlerDefinition>>(filePath, { hot });
    const handler = imported.default ?? imported.handler;

    if (!handler?.customId || !handler.execute) {
      logger.warn(`Skipping invalid button handler: ${filePath}`);
      continue;
    }

    buttonHandlers.push(handler);
    logger.debug('Loaded button handler', { customId: String(handler.customId) });
  }
}

async function loadSelectHandlers(folder: string, hot: boolean): Promise<void> {
  for (const filePath of walkSourceFiles(folder)) {
    const imported = await loadModule<HandlerModule<SelectMenuHandlerDefinition>>(filePath, { hot });
    const handler = imported.default ?? imported.handler;

    if (!handler?.customId || !handler.execute) {
      logger.warn(`Skipping invalid selectMenu handler: ${filePath}`);
      continue;
    }

    selectHandlers.push(handler);
    logger.debug('Loaded selectMenu handler', { customId: String(handler.customId) });
  }
}

async function loadModalHandlers(folder: string, hot: boolean): Promise<void> {
  for (const filePath of walkSourceFiles(folder)) {
    const imported = await loadModule<HandlerModule<ModalHandlerDefinition>>(filePath, { hot });
    const handler = imported.default ?? imported.handler;

    if (!handler?.customId || !handler.execute) {
      logger.warn(`Skipping invalid modal handler: ${filePath}`);
      continue;
    }

    modalHandlers.push(handler);
    logger.debug('Loaded modal handler', { customId: String(handler.customId) });
  }
}

export async function handleButton(interaction: ButtonInteraction): Promise<void> {
  await dispatchInteraction(interaction, buttonHandlers, 'button');
}

export async function handleSelectMenu(interaction: StringSelectMenuInteraction): Promise<void> {
  await dispatchInteraction(interaction, selectHandlers, 'selectMenu');
}

export async function handleModal(interaction: ModalSubmitInteraction): Promise<void> {
  await dispatchInteraction(interaction, modalHandlers, 'modal');
}

/** @deprecated Handlers are loaded from files — kept for manual registration in tests */
export function registerButtonHandler(handler: ButtonHandlerDefinition): void {
  buttonHandlers.push(handler);
}

/** @deprecated Handlers are loaded from files — kept for manual registration in tests */
export function registerSelectHandler(handler: SelectMenuHandlerDefinition): void {
  selectHandlers.push(handler);
}

/** @deprecated Handlers are loaded from files — kept for manual registration in tests */
export function registerModalHandler(handler: ModalHandlerDefinition): void {
  modalHandlers.push(handler);
}

export async function reloadInteractions(): Promise<void> {
  logger.info('Reloading interaction handlers...');
  await loadInteractions();
}
