import {
  readFile,
  writeFile,
} from 'node:fs/promises';

const WARNING_FILE =
  './src/data/warnings.json';

export async function getWarnings() {
  const data = await readFile(
    WARNING_FILE,
    'utf-8',
  );

  return JSON.parse(data);
}

export async function saveWarnings(
  warnings: unknown[],
) {
  await writeFile(
    WARNING_FILE,
    JSON.stringify(
      warnings,
      null,
      2,
    ),
  );
}