export function createProgressBar(current: number, max: number, size = 10) {
  const percentage = current / max;

  const filled = Math.round(percentage * size);

  const empty = size - filled;

  return "█".repeat(filled) + "░".repeat(empty);
}
