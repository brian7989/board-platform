import { describe, expect, it } from "vitest";
import { createJob } from "../jobs/actions.js";
import { assignJobs } from "../jobs/dispatch.js";
import { newState, withRobot } from "../../simulation/testState.js";
import { moveRobots, SPEED_METERS_PER_SECOND } from "./movement.js";

describe("moveRobots", () => {
  it("advances a moving robot 1.2 m/s along its route and sets its heading", () => {
    const state = withRobot(newState(), "robot-1", { status: "moving", route: ["wp-3"] }); // wp-2 -> wp-3, along +x
    const robot = moveRobots(state, 1).robots["robot-1"]!;
    expect(robot.position.x).toBeCloseTo(11 + SPEED_METERS_PER_SECOND);
    expect(robot.position.y).toBeCloseTo(4);
    expect(robot.heading).toBeCloseTo(0);
    expect(robot.drivenMeters).toBeCloseTo(1.2);
  });

  it("leaves idle robots and their record untouched", () => {
    const state = newState();
    expect(moveRobots(state, 1)).toBe(state);
  });

  it("sends an assigned robot to the pickup: job becomes pickingUp", () => {
    const { state, id } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    const moved = moveRobots(assignJobs(state), 0.1);
    expect(moved.jobs[id]!.status).toBe("pickingUp");
    expect(moved.robots["robot-3"]!.status).toBe("moving");
  });

  it("skips pickingUp when the robot is already at the pickup", () => {
    const { state, id } = createJob(newState(), { requestorId: "req-1", from: "wp-2", to: "wp-4" });
    const moved = moveRobots(assignJobs(state), 0.1);
    expect(moved.jobs[id]!.status).toBe("delivering");
    expect(moved.robots["robot-1"]!.route).toEqual(["wp-3", "wp-4"]);
  });

  it("turns pickup arrival into delivering, and drop-off arrival into done", () => {
    const { state, id } = createJob(newState(), { requestorId: "req-1", from: "wp-1", to: "wp-4" });
    let current = assignJobs(state);
    current = moveRobots(current, 6 / SPEED_METERS_PER_SECOND + 0.01); // 6 m to the pickup
    expect(current.jobs[id]!.status).toBe("delivering");
    expect(current.robots["robot-3"]!.waypointId).toBe("wp-1");

    current = moveRobots(current, 24 / SPEED_METERS_PER_SECOND + 0.1); // 24 m to wp-4
    expect(current.jobs[id]!.status).toBe("done");
    expect(current.robots["robot-3"]).toMatchObject({ status: "idle", waypointId: "wp-4", route: [] });
    expect(current.robots["robot-3"]!.jobId).toBeUndefined();
  });

  it("does not move a paused robot", () => {
    const state = withRobot(newState(), "robot-1", { status: "paused", route: ["wp-3"] });
    expect(moveRobots(state, 1)).toBe(state);
  });
});
