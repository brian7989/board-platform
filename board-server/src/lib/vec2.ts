import type { Vec2 } from "@your-org/board-sdk/contract";

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Moves from `a` toward `b` by at most `amount` meters. */
export function moveToward(a: Vec2, b: Vec2, amount: number): Vec2 {
  const total = distance(a, b);
  if (total <= amount) return b;
  const t = amount / total;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}
