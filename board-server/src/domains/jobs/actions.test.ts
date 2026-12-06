import { BoardError } from "@your-org/board-sdk/contract";
import { describe, expect, it } from "vitest";
import { createFloor } from "../floor/fixture.js";
import { newState } from "../../simulation/testState.js";
import { cancelJob, createJob } from "./actions.js";

const valid = { requestorId: "req-1", from: "wp-1", to: "wp-4" };

function codeOf(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    if (error instanceof BoardError) return error.code;
    throw error;
  }
  return "no error";
}

describe("jobs.create", () => {
  it("adds a queued job and returns its id", () => {
    const { state, id } = createJob(newState(), valid);
    expect(state.jobs[id]).toMatchObject({ id, status: "queued", from: "wp-1", to: "wp-4", requestorId: "req-1" });
  });

  it("refuses an unknown requestor with NOT_FOUND", () => {
    expect(codeOf(() => createJob(newState(), { ...valid, requestorId: "nobody" }))).toBe("NOT_FOUND");
  });

  it("refuses an unknown waypoint with NOT_FOUND", () => {
    expect(codeOf(() => createJob(newState(), { ...valid, from: "nowhere" }))).toBe("NOT_FOUND");
    expect(codeOf(() => createJob(newState(), { ...valid, to: "nowhere" }))).toBe("NOT_FOUND");
  });

  it("refuses the same from and to with INVALID", () => {
    expect(codeOf(() => createJob(newState(), { ...valid, to: "wp-1" }))).toBe("INVALID");
  });

  it("refuses a pair with no route with INVALID", () => {
    const state = { ...newState(), floor: { ...createFloor(), edges: {} } };
    expect(codeOf(() => createJob(state, valid))).toBe("INVALID");
  });
});

describe("jobs.cancel", () => {
  it("cancels a queued job", () => {
    const { state, id } = createJob(newState(), valid);
    expect(cancelJob(state, id).jobs[id]!.status).toBe("cancelled");
  });

  it("releases the robot of an assigned job", () => {
    const { state, id } = createJob(newState(), valid);
    const assigned = { ...state, jobs: { [id]: { ...state.jobs[id]!, status: "assigned" as const, robotId: "robot-1" } } };
    const next = cancelJob({ ...assigned, robots: { ...assigned.robots, "robot-1": { ...assigned.robots["robot-1"]!, jobId: id, route: ["wp-1"] } } }, id);
    expect(next.robots["robot-1"]!.jobId).toBeUndefined();
    expect(next.robots["robot-1"]!.route).toEqual([]);
  });

  it("refuses an unknown job with NOT_FOUND", () => {
    expect(codeOf(() => cancelJob(newState(), "job-99"))).toBe("NOT_FOUND");
  });

  it("refuses a cancelled job with CONFLICT", () => {
    const { state, id } = createJob(newState(), valid);
    const cancelled = cancelJob(state, id);
    expect(codeOf(() => cancelJob(cancelled, id))).toBe("CONFLICT");
  });

  it("refuses a done job with CONFLICT", () => {
    const { state, id } = createJob(newState(), valid);
    const done = { ...state, jobs: { [id]: { ...state.jobs[id]!, status: "done" as const } } };
    expect(codeOf(() => cancelJob(done, id))).toBe("CONFLICT");
  });
});
