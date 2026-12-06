/** 0.42 → "42%" */
export function formatPercent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}
