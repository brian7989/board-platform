import { describe, expect, it } from "vitest";
import { createJob } from "../domains/jobs/actions.js";
import { createRng } from "./random.js";
import { createInitialState } from "./state.js";
import { step } from "./step.js";
import { newState, withRobot } from "./testState.js";

const rng = () => createRng(1);

describe("step", () => {
  it("takes a job queued -> assigned -> pickingUp -> delivering -> done", () => {
    const { state, id } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const seen: string[] = [];
    let current = state;
    const random = rng();
    for (let i = 0; i < 400 && current.jobs[id]!.status !== "done"; i++) {
      const status = current.jobs[id]!.status;
      if (seen.at(-1) !== status) seen.push(status);
      current = step(current, 0.5, random);
    }
    seen.push(current.jobs[id]!.status);
    expect(seen).toEqual(["queued", "assigned", "pickingUp", "delivering", "done"]);
    expect(current.robots["robot-3"]!.status).toBe("idle");
  });

  it("drives a low-battery idle robot to a charger and charges it", () => {
    let state = withRobot(newState(), "robot-1", { battery: 0.1 });
    const random = rng();
    const statuses = new Set<string>();
    for (let i = 0; i < 600 && state.robots["robot-1"]!.battery < 1; i++) {
      state = step(state, 0.5, random);
      statuses.add(state.robots["robot-1"]!.status);
    }
    expect(statuses).toContain("moving");
    expect(statuses).toContain("charging");
    expect(state.robots["robot-1"]!.battery).toBe(1);
    expect(state.floor.waypoints[state.robots["robot-1"]!.waypointId]!.kind).toBe("charger");
  });

  it("keeps floor and requestors by reference, and jobs and robots when nothing changed", () => {
    const state = newState();
    const next = step(state, 0.1, rng());
    expect(next.floor).toBe(state.floor);
    expect(next.requestors).toBe(state.requestors);
    expect(next.jobs).toBe(state.jobs);
    expect(next.robots).toBe(state.robots);
  });

  it("keeps jobs by reference in a tick where no job changed", () => {
    const { state } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const assigned = step(state, 0.1, rng()); // job becomes assigned
    const moving = step(assigned, 0.1, rng()); // job becomes pickingUp
    const driving = step(moving, 0.1, rng()); // robot drives, job unchanged
    expect(driving.jobs).toBe(moving.jobs);
    expect(driving.robots).not.toBe(moving.robots);
  });

  it("prunes finished jobs through the tick and never active ones", () => {
    let state = newState();
    const jobs = { ...state.jobs };
    for (let i = 0; i < 205; i++) {
      jobs[`old-${i}`] = { id: `old-${i}`, requestorId: "req-1", from: "wp-1", to: "wp-4", status: "done", createdAt: i };
    }
    jobs["live"] = { id: "live", requestorId: "req-1", from: "wp-1", to: "wp-4", status: "delivering", createdAt: -1 };
    state = step({ ...state, jobs }, 0.1, rng());
    expect(Object.keys(state.jobs)).toHaveLength(201);
    expect(state.jobs["live"]).toBeDefined();
    expect(state.jobs["old-4"]).toBeUndefined();
    expect(state.jobs["old-5"]).toBeDefined();
  });

  it("shows a new job as assigned for one tick before the robot drives off", () => {
    const { state, id } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const first = step(state, 0.1, rng());
    expect(first.jobs[id]!.status).toBe("assigned");
    expect(first.robots["robot-3"]!.status).toBe("idle");
    expect(step(first, 0.1, rng()).jobs[id]!.status).toBe("pickingUp");
  });

  it("creates jobs on its own when demand is on, and not when off", () => {
    const run = (demand: boolean) => {
      let state = createInitialState({ demand, now: 0 });
      const random = createRng(7);
      for (let i = 0; i < 200; i++) state = step(state, 0.1, random);
      return Object.keys(state.jobs).length;
    };
    expect(run(true)).toBeGreaterThan(0);
    expect(run(false)).toBe(0);
  });

  it("is repeatable for the same seed", () => {
    const run = () => {
      let state = createInitialState({ demand: true, now: 0 });
      const random = createRng(3);
      for (let i = 0; i < 300; i++) state = step(state, 0.1, random);
      return state.jobs;
    };
    expect(run()).toEqual(run());
  });
});
