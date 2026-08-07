import { logger, LogContext } from '@/utils/logger';

/**
 * Wraps async work with centralized error logging.
 * Returns `null` on failure instead of throwing — useful for event listeners.
 */
export async function safeAsync<T>(
  label: string,
  fn: () => Promise<T>,
  context?: LogContext,
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    logger.error(label, context, error);
    return null;
  }
}

/** Same as safeAsync but re-throws after logging (for callers that handle errors upstream) */
export async function safeAsyncRethrow<T>(
  label: string,
  fn: () => Promise<T>,
  context?: LogContext,
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    logger.error(label, context, error);
    throw error;
  }
}
