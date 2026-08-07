import fs from 'fs';
import path from 'path';

/** Recursively collect .ts / .js files under a directory (skips dotfiles) */
export function walkSourceFiles(rootDir: string): string[] {
  if (!fs.existsSync(rootDir)) return [];

  const files: string[] = [];

  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(rootDir, entry.name);

    if (entry.isDirectory()) {
      files.push(...walkSourceFiles(fullPath));
      continue;
    }

    if (entry.name.endsWith('.ts') || entry.name.endsWith('.js')) {
      files.push(fullPath);
    }
  }

  return files;
}

/** Infer domain folder name from an event file path inside src/events/ */
export function inferDomainFromPath(filePath: string, eventsRoot: string): string | undefined {
  const relative = path.relative(eventsRoot, filePath);
  const [domain] = relative.split(path.sep);
  return domain || undefined;
}
