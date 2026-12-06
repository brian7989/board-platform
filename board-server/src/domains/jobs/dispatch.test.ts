import { describe, expect, it } from "vitest";
import { newState, withRobot } from "../../simulation/testState.js";
import { createJob } from "./actions.js";
import { assignJobs } from "./dispatch.js";

const queued = () => createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });

describe("assignJobs", () => {
  it("gives the job to the nearest idle robot", () => {
    // robot-3 waits at wp-5, 6 m from wp-1; robot-3 at wp-2 is 8 m away.
    const { state, id } = queued();
    const next = assignJobs(state);
    expect(next.jobs[id]).toMatchObject({ status: "assigned", robotId: "robot-3" });
    expect(next.robots["robot-3"]).toMatchObject({ jobId: id, route: ["wp-1"] });
  });

  it("skips paused robots", () => {
    const { state, id } = queued();
    const next = assignJobs(withRobot(state, "robot-3", { status: "paused" }));
    expect(next.jobs[id]!.robotId).not.toBe("robot-3");
  });

  it("skips robots below 30% battery", () => {
    const { state, id } = queued();
    const next = assignJobs(withRobot(state, "robot-3", { battery: 0.29 }));
    expect(next.jobs[id]!.robotId).not.toBe("robot-3");
  });

  it("leaves the job queued when no robot can take it", () => {
    let { state, id } = queued();
    for (const robotId of Object.keys(state.robots)) state = withRobot(state, robotId, { battery: 0.1 });
    const next = assignJobs(state);
    expect(next).toBe(state);
    expect(next.jobs[id]!.status).toBe("queued");
  });

  it("gives each robot at most one job", () => {
    let { state } = queued();
    state = createJob(state, { requestorId: "req-1", from: "wp-1", to: "wp-4" }).state;
    const next = assignJobs(state);
    const robotIds = Object.values(next.jobs).map((job) => job.robotId);
    expect(new Set(robotIds).size).toBe(2);
  });
});
