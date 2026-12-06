import type { Floor, Id } from "@your-org/board-sdk/contract";
import { distance } from "../../lib/vec2.js";

/** Cheapest route by edge length, from and to included. `null` when there is none. */
export function shortestPath(floor: Floor, from: Id, to: Id): Id[] | null {
  if (!floor.waypoints[from] || !floor.waypoints[to]) return null;

  const neighbors = new Map<Id, Id[]>();
  for (const edge of Object.values(floor.edges)) {
    neighbors.set(edge.from, [...(neighbors.get(edge.from) ?? []), edge.to]);
    neighbors.set(edge.to, [...(neighbors.get(edge.to) ?? []), edge.from]);
  }

  const cost = new Map<Id, number>([[from, 0]]);
  const previous = new Map<Id, Id>();
  const open = new Set<Id>([from]);

  while (open.size > 0) {
    let current: Id | undefined;
    for (const id of open) if (current === undefined || cost.get(id)! < cost.get(current)!) current = id;
    open.delete(current!);
    if (current === to) break;

    for (const next of neighbors.get(current!) ?? []) {
      const step = distance(floor.waypoints[current!]!.position, floor.waypoints[next]!.position);
      const total = cost.get(current!)! + step;
      if (total < (cost.get(next) ?? Infinity)) {
        cost.set(next, total);
        previous.set(next, current!);
        open.add(next);
      }
    }
  }

  if (!cost.has(to)) return null;
  const path = [to];
  while (path[0] !== from) path.unshift(previous.get(path[0]!)!);
  return path;
}

/** Total length in meters of a route. */
export function routeLength(floor: Floor, path: readonly Id[]): number {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    total += distance(floor.waypoints[path[i - 1]!]!.position, floor.waypoints[path[i]!]!.position);
  }
  return total;
}
