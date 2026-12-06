import type { Vec2 } from "@your-org/board-sdk/widget";

type FloorSize = { width: number; depth: number };

/** Floor (x, y) in meters to Three.js (x, 0, z), with the floor centered at the origin. */
export function toScene(position: Vec2, size: FloorSize): [number, number, number] {
  return [position.x - size.width / 2, 0, position.y - size.depth / 2];
}
