import { describe, expect, it } from "vitest";
import { createFloor } from "./fixture.js";
import { routeLength, shortestPath } from "./routing.js";

describe("fixture floor", () => {
  it("has 12 waypoints (6 stations, 2 chargers, 4 junctions) and 17 edges", () => {
    const floor = createFloor();
    const kinds = Object.values(floor.waypoints).map((w) => w.kind);
    expect(kinds).toHaveLength(12);
    expect(kinds.filter((k) => k === "station")).toHaveLength(6);
    expect(kinds.filter((k) => k === "charger")).toHaveLength(2);
    expect(kinds.filter((k) => k === "junction")).toHaveLength(4);
    expect(Object.keys(floor.edges)).toHaveLength(17);
  });
});

describe("shortestPath", () => {
  const floor = createFloor();

  it("follows the straight row", () => {
    expect(shortestPath(floor, "wp-1", "wp-4")).toEqual(["wp-1", "wp-2", "wp-3", "wp-4"]);
  });

  it("returns the cheapest route by length", () => {
    const path = shortestPath(floor, "wp-1", "wp-12")!;
    expect(path[0]).toBe("wp-1");
    expect(path.at(-1)).toBe("wp-12");
    expect(routeLength(floor, path)).toBeCloseTo(24 + 12); // 3 columns of 8 m, 2 rows of 6 m
  });

  it("is a single waypoint when from and to are the same", () => {
    expect(shortestPath(floor, "wp-5", "wp-5")).toEqual(["wp-5"]);
  });

  it("returns null when no route exists", () => {
    const cut = { ...floor, edges: {} };
    expect(shortestPath(cut, "wp-1", "wp-2")).toBeNull();
  });

  it("returns null for an unknown waypoint", () => {
    expect(shortestPath(floor, "wp-1", "nowhere")).toBeNull();
  });
});
