import { Client } from '@/config/client';
import { BotEvent } from '@/types';
import { inferDomainFromPath, loadModule, logger, resolveSourceDir, walkSourceFiles } from '@/utils';
import { isHotReloadEnabled } from '@/utils/loadModule';
import { safeAsync } from '@/utils/safeAsync';

type EventModule = { default?: BotEvent; event?: BotEvent };

/**
 * Dynamically loads Discord events from domain folders under src/events/.
 *
 * Example layout:
 *   events/client/ready.ts
 *   events/interactions/interactionCreate.ts
 */
export async function loadEvents(client: Client): Promise<void> {
  const eventsPath = resolveSourceDir('events');
  const files = walkSourceFiles(eventsPath);
  const hot = isHotReloadEnabled();
  let count = 0;

  for (const filePath of files) {
    const imported = await loadModule<EventModule>(filePath, { hot });
    const event = imported.default ?? imported.event;

    if (!event?.name || !event.execute) {
      logger.warn(`Skipping invalid event file: ${filePath}`);
      continue;
    }

    if (!event.domain) {
      event.domain = inferDomainFromPath(filePath, eventsPath) as BotEvent['domain'];
    }

    const listener = (...args: unknown[]) => {
      void safeAsync(
        `Event ${String(event.name)} failed`,
        async () => {
          await (event.execute as (...params: unknown[]) => void | Promise<void>)(...args);
        },
        {
          event: String(event.name),
          domain: event.domain,
        },
      );
    };

    if (event.once) {
      client.once(event.name, listener as never);
    } else {
      client.on(event.name, listener as never);
    }

    count++;
    logger.debug(`Loaded event: ${String(event.name)}`, { domain: event.domain, once: event.once });
  }

  logger.info(`Loaded ${count} event(s) from ${files.length} file(s)`);
}
