import { diffBoardData } from "@your-org/board-sdk/contract";
import { describe, expect, it } from "vitest";
import { createJob } from "../domains/jobs/actions.js";
import { createRng } from "./random.js";
import { step } from "./step.js";
import { newState, withRobot } from "./testState.js";
import { toBoardData } from "./toBoardData.js";

const sorted = (value: object) => Object.keys(value).sort();

describe("toBoardData", () => {
  it("has exactly the contract's slices and fields", () => {
    const { state } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const assigned = step(state, 0.1, createRng(1)); // robot-3 and the job both have optional fields
    const data = toBoardData(assigned);

    expect(sorted(data)).toEqual(["floor", "jobs", "poses", "requestors", "robots"]);
    expect(sorted(data.floor)).toEqual(["edges", "size", "waypoints"]);
    expect(sorted(Object.values(data.floor.waypoints)[0]!)).toEqual(["id", "kind", "name", "position"]);
    expect(sorted(Object.values(data.floor.edges)[0]!)).toEqual(["from", "id", "to"]);
    expect(sorted(data.robots["robot-3"]!)).toEqual(["battery", "id", "jobId", "name", "status"]);
    expect(sorted(data.robots["robot-2"]!)).toEqual(["battery", "id", "name", "status"]);
    expect(sorted(data.poses["robot-1"]!)).toEqual(["heading", "position"]);
    expect(sorted(Object.values(data.jobs)[0]!)).toEqual(["createdAt", "from", "id", "robotId", "requestorId", "status", "to"].sort());
    expect(sorted(Object.values(data.requestors)[0]!)).toEqual(["id", "kind", "name"]);
  });

  it("never leaks internal robot fields", () => {
    const robot = toBoardData(newState()).robots["robot-1"]!;
    for (const internal of ["route", "waypointId", "drivenMeters", "position", "heading", "pose", "pausedStatus"]) {
      expect(robot).not.toHaveProperty(internal);
    }
  });

  it("returns the same slice object while its internal state is unchanged", () => {
    const state = newState();
    const first = toBoardData(state);
    const next = step(state, 0.1, createRng(1));
    const second = toBoardData(next, first);
    expect(second.floor).toBe(first.floor);
    expect(second.requestors).toBe(first.requestors);
    expect(second.jobs).toBe(first.jobs);
    expect(second.robots).toBe(first.robots);
  });

  it("returns a new slice object when a slice changes", () => {
    const state = newState();
    const first = toBoardData(state);
    const { state: withJob } = createJob(state, { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const second = toBoardData(withJob, first);
    expect(second.jobs).not.toBe(first.jobs);
    expect(second.floor).toBe(first.floor);
  });

  it("keeps the Robot object when only the robot's position changed, but makes a new Pose", () => {
    const state = newState();
    const first = toBoardData(state);
    const moved = withRobot(state, "robot-1", { position: { x: 99, y: 7 }, heading: 1 });
    const second = toBoardData(moved, first);
    expect(second.robots["robot-1"]).toBe(first.robots["robot-1"]);
    expect(second.robots).toBe(first.robots);
    expect(second.poses["robot-1"]).not.toBe(first.poses["robot-1"]);
    expect(second.poses["robot-2"]).toBe(first.poses["robot-2"]);
    expect(second.poses["robot-1"]).toEqual({ position: { x: 99, y: 7 }, heading: 1 });
  });

  it("keeps Job and Requestor objects when rebuilt internal objects are equal", () => {
    const { state } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const first = toBoardData(state);
    const rebuilt = {
      ...state,
      jobs: Object.fromEntries(Object.entries(state.jobs).map(([id, job]) => [id, { ...job }])),
      requestors: Object.fromEntries(Object.entries(state.requestors).map(([id, r]) => [id, { ...r }])),
    };
    const second = toBoardData(rebuilt, first);
    expect(second.jobs).toBe(first.jobs);
    expect(second.requestors).toBe(first.requestors);
    expect(second).toBe(first);
  });

  it("reports battery in whole percent steps", () => {
    const state = withRobot(newState(), "robot-1", { battery: 0.7349 });
    const first = toBoardData(state);
    expect(first.robots["robot-1"]!.battery).toBe(0.73);
    const drained = toBoardData(withRobot(state, "robot-1", { battery: 0.7301 }), first);
    expect(drained.robots["robot-1"]).toBe(first.robots["robot-1"]);
    const lower = toBoardData(withRobot(state, "robot-1", { battery: 0.7249 }), first);
    expect(lower.robots["robot-1"]).not.toBe(first.robots["robot-1"]);
    expect(lower.robots["robot-1"]!.battery).toBe(0.72);
  });

  it("produces a patch with only poses when only positions changed", () => {
    const state = newState();
    const first = toBoardData(state);
    const second = toBoardData(withRobot(state, "robot-2", { position: { x: 1, y: 2 } }), first);
    const patch = diffBoardData(first, second);
    expect(Object.keys(patch)).toEqual(["poses"]);
    expect(Object.keys(patch.poses!.set!)).toEqual(["robot-2"]);
    expect(patch.poses!.removed).toBeUndefined();
  });
});
