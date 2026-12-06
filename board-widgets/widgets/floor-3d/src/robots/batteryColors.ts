export const LOW_BATTERY = 0.2;
export const OK_BATTERY = 0.5;

/** green ≥ 50%, yellow ≥ 20%, red below. */
export function batteryColor(fraction: number): string {
  if (fraction >= OK_BATTERY) return "green";
  if (fraction >= LOW_BATTERY) return "yellow";
  return "red";
}
