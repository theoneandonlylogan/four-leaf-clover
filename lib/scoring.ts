/** Monthly Wikipedia pageviews treated as the rare end of the curve. */
export const FREQ_FLOOR = 2_000;
/** Monthly Wikipedia pageviews treated as the common end of the curve. */
export const FREQ_CEILING = 5_000_000;

export const CLOVER_LABELS = [
  "Four-leaf",
  "Shamrock",
  "Clover",
  "Weed",
] as const;

export type CloverLabel = (typeof CLOVER_LABELS)[number];

/**
 * Map internet frequency to 0–100 with a log curve against a global
 * floor/ceiling. Rare entities score high; common ones score low.
 * Frequency is never compared against the other answers that day.
 */
export function frequencyToPoints(frequency: number): number {
  const freq = Math.max(1, frequency);
  const logF = Math.log10(freq);
  const logFloor = Math.log10(FREQ_FLOOR);
  const logCeil = Math.log10(FREQ_CEILING);
  const t = (logCeil - logF) / (logCeil - logFloor);
  return Math.round(Math.min(100, Math.max(0, t * 100)));
}

export function cloverLabel(points: number): CloverLabel {
  if (points >= 75) return "Four-leaf";
  if (points >= 50) return "Shamrock";
  if (points >= 25) return "Clover";
  return "Weed";
}

export function scoreAnswer(valid: boolean, frequency: number | null): {
  points: number;
  clover: CloverLabel;
} {
  if (!valid || frequency == null) {
    return { points: 0, clover: "Weed" };
  }
  const points = frequencyToPoints(frequency);
  return { points, clover: cloverLabel(points) };
}
