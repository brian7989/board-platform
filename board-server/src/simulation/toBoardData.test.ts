import { describe, expect, it } from "vitest";
import { createJob } from "../domains/jobs/actions.js";
import { createRng } from "./random.js";
import { step } from "./step.js";
import { newState } from "./testState.js";
import { toBoardData } from "./toBoardData.js";

const sorted = (value: object) => Object.keys(value).sort();

describe("toBoardData", () => {
  it("has exactly the contract's slices and fields", () => {
    const { state } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const assigned = step(state, 0.1, createRng(1)); // robot-3 and the job both have optional fields
    const data = toBoardData(assigned);

    expect(sorted(data)).toEqual(["floor", "jobs", "requestors", "robots"]);
    expect(sorted(data.floor)).toEqual(["edges", "size", "waypoints"]);
    expect(sorted(Object.values(data.floor.waypoints)[0]!)).toEqual(["id", "kind", "name", "position"]);
    expect(sorted(Object.values(data.floor.edges)[0]!)).toEqual(["from", "id", "to"]);
    expect(sorted(data.robots["robot-3"]!)).toEqual(["battery", "id", "jobId", "name", "pose", "status"]);
    expect(sorted(data.robots["robot-2"]!)).toEqual(["battery", "id", "name", "pose", "status"]);
    expect(sorted(data.robots["robot-1"]!.pose)).toEqual(["heading", "position"]);
    expect(sorted(Object.values(data.jobs)[0]!)).toEqual(["createdAt", "from", "id", "robotId", "requestorId", "status", "to"].sort());
    expect(sorted(Object.values(data.requestors)[0]!)).toEqual(["id", "kind", "name"]);
  });

  it("never leaks internal robot fields", () => {
    const robot = toBoardData(newState()).robots["robot-1"]!;
    for (const internal of ["route", "waypointId", "drivenMeters", "position", "pausedStatus"]) {
      expect(robot).not.toHaveProperty(internal);
    }
  });

  it("returns the same slice object while its internal state is unchanged", () => {
    const state = newState();
    const first = toBoardData(state);
    const next = step(state, 0.1, createRng(1));
    const second = toBoardData(next);
    expect(second.floor).toBe(first.floor);
    expect(second.requestors).toBe(first.requestors);
    expect(second.jobs).toBe(first.jobs);
    expect(second.robots).toBe(first.robots);
  });

  it("returns a new slice object when a slice changes", () => {
    const state = newState();
    const first = toBoardData(state);
    const { state: withJob } = createJob(state, { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const second = toBoardData(withJob);
    expect(second.jobs).not.toBe(first.jobs);
    expect(second.floor).toBe(first.floor);
  });
});
