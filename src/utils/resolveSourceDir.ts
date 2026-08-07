import fs from 'fs';
import path from 'path';

/**
 * Resolve a directory next to the running entry script (`src/` or `dist/`).
 * Prefer this over `__dirname` — ESLint treats source files as ESM where `__dirname` is undefined.
 */
export function resolveSourceDir(name: string): string {
  const entry = process.argv[1];
  if (entry) {
    const sibling = path.join(path.dirname(path.resolve(entry)), name);
    if (fs.existsSync(sibling)) {
      return sibling;
    }
  }
  return path.join(process.cwd(), 'src', name);
}
