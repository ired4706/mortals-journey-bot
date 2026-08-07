import path from 'path';

export interface LoadModuleOptions {
  /** Clear require cache before loading — enables hot reload during ts-node-dev */
  hot?: boolean;
}

/**
 * Dynamically load a source module at runtime (commands, events, interactions).
 *
 * Dynamic `import()` with `file://` URLs fails for `.ts` files under ts-node + CommonJS.
 * `require()` is registered by ts-node for TypeScript and works for compiled `.js` in dist/.
 */
export async function loadModule<T = Record<string, unknown>>(
  absolutePath: string,
  options?: LoadModuleOptions,
): Promise<T> {
  const resolved = path.resolve(absolutePath);

  if (options?.hot && require.cache[resolved]) {
    delete require.cache[resolved];
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require(resolved) as T;
}

/** True when running under ts-node-dev / development reload */
export function isHotReloadEnabled(): boolean {
  return process.env.NODE_ENV !== 'production';
}
