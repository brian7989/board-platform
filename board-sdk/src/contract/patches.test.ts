import { describe, expect, it } from "vitest";
import type { BoardData } from "./index.js";
import { applyPatch, diffBoardData, isEmptyPatch } from "./patches.js";

const robot = (id: string, battery = 1) => ({ id, name: id, status: "idle" as const, battery });
const floor = { size: { width: 1, depth: 1 }, waypoints: {}, edges: {} };
const base: BoardData = {
  floor,
  robots: { r1: robot("r1"), r2: robot("r2") },
  poses: { r1: { position: { x: 0, y: 0 }, heading: 0 } },
  jobs: {},
  requestors: {},
};

describe("diffBoardData", () => {
  it("returns everything when there is no previous data", () => {
    const patch = diffBoardData(undefined, base);
    expect(patch.floor).toBe(floor);
    expect(Object.keys(patch.robots!.set!)).toEqual(["r1", "r2"]);
    expect(patch.jobs).toEqual({ set: {} });
  });

  it("returns only the items whose reference changed, and removed ids", () => {
    const r1 = robot("r1", 0.5);
    const next = { ...base, robots: { r1 } };
    expect(diffBoardData(base, next)).toEqual({ robots: { set: { r1 }, removed: ["r2"] } });
  });

  it("is empty when nothing changed", () => {
    expect(isEmptyPatch(diffBoardData(base, { ...base }))).toBe(true);
  });
});

describe("applyPatch", () => {
  it("applies changes and keeps untouched references", () => {
    const r1 = robot("r1", 0.5);
    const next = applyPatch(base, { robots: { set: { r1 }, removed: ["r2"] } });
    expect(next.robots).toEqual({ r1 });
    expect(next.robots.r1).toBe(r1);
    expect(next.poses).toBe(base.poses);
    expect(next.floor).toBe(floor);
  });

  it("round-trips with diffBoardData", () => {
    const next: BoardData = {
      ...base,
      robots: { r1: base.robots.r1!, r3: robot("r3") },
      poses: { r1: { position: { x: 1, y: 2 }, heading: 1 } },
    };
    expect(applyPatch(base, diffBoardData(base, next))).toEqual(next);
  });
});
