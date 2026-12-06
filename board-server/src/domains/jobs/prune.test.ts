import { describe, expect, it } from "vitest";
import type { Job, JobStatus } from "@your-org/board-sdk/contract";
import { newState } from "../../simulation/testState.js";
import { pruneJobs } from "./prune.js";

const job = (id: string, status: JobStatus, createdAt: number): Job => ({ id, requestorId: "req-1", from: "wp-1", to: "wp-4", status, createdAt });
const stateWith = (jobs: Job[]) => ({ ...newState(), jobs: Object.fromEntries(jobs.map((j) => [j.id, j])) });

describe("pruneJobs", () => {
  it("keeps the newest 200 finished jobs and drops the oldest", () => {
    const jobs = Array.from({ length: 250 }, (_, i) => job(`j${i}`, i % 2 ? "done" : "cancelled", i));
    const next = pruneJobs(stateWith(jobs));
    expect(Object.keys(next.jobs)).toHaveLength(200);
    expect(next.jobs["j49"]).toBeUndefined();
    expect(next.jobs["j50"]).toBeDefined();
  });

  it("never removes active jobs, however old", () => {
    const active: JobStatus[] = ["queued", "assigned", "pickingUp", "delivering"];
    const jobs = [...active.map((s, i) => job(`a-${s}`, s, -100 + i)), ...Array.from({ length: 210 }, (_, i) => job(`d${i}`, "done", i))];
    const next = pruneJobs(stateWith(jobs));
    for (const s of active) expect(next.jobs[`a-${s}`]).toBeDefined();
    expect(Object.keys(next.jobs)).toHaveLength(204);
  });

  it("returns the same state when under the limit", () => {
    const state = stateWith(Array.from({ length: 200 }, (_, i) => job(`j${i}`, "done", i)));
    expect(pruneJobs(state)).toBe(state);
  });
});
