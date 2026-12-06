import { describe, expect, it } from "vitest";
import type { BoardData } from "../../contract/index.js";
import { changedSlices } from "./changedSlices.js";

const data = (): BoardData => ({ floor: {} as BoardData["floor"], robots: {}, jobs: {}, requestors: {} });

describe("changedSlices", () => {
  it("returns every slice when there is no previous data", () => {
    const next = data();
    expect(changedSlices(undefined, next)).toEqual(next);
  });

  it("returns only slices whose reference changed", () => {
    const prev = data();
    const jobs = {};
    expect(changedSlices(prev, { ...prev, jobs })).toStrictEqual({ jobs });
  });

  it("returns nothing when no reference changed", () => {
    const prev = data();
    expect(changedSlices(prev, { ...prev })).toEqual({});
  });
});
