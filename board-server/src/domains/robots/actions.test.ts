import { BoardError } from "@your-org/board-sdk/contract";
import { describe, expect, it } from "vitest";
import { newState, withRobot } from "../../simulation/testState.js";
import { pauseRobot, resumeRobot } from "./actions.js";

function codeOf(run: () => unknown): string {
  try {
    run();
  } catch (error) {
    if (error instanceof BoardError) return error.code;
    throw error;
  }
  return "no error";
}

describe("robots.pause", () => {
  it("stops the robot and keeps its job", () => {
    const moving = withRobot(newState(), "robot-1", { status: "moving", jobId: "job-1", route: ["wp-1"] });
    const paused = pauseRobot(moving, "robot-1").robots["robot-1"]!;
    expect(paused).toMatchObject({ status: "paused", jobId: "job-1", route: ["wp-1"] });
  });

  it("refuses an unknown robot with NOT_FOUND", () => {
    expect(codeOf(() => pauseRobot(newState(), "nobody"))).toBe("NOT_FOUND");
  });

  it("refuses a paused robot with CONFLICT", () => {
    const paused = pauseRobot(newState(), "robot-1");
    expect(codeOf(() => pauseRobot(paused, "robot-1"))).toBe("CONFLICT");
  });
});

describe("robots.resume", () => {
  it("continues the previous activity", () => {
    const moving = withRobot(newState(), "robot-1", { status: "moving", route: ["wp-1"] });
    const resumed = resumeRobot(pauseRobot(moving, "robot-1"), "robot-1").robots["robot-1"]!;
    expect(resumed.status).toBe("moving");
    expect(resumed.pausedStatus).toBeUndefined();
  });

  it("refuses an unknown robot with NOT_FOUND", () => {
    expect(codeOf(() => resumeRobot(newState(), "nobody"))).toBe("NOT_FOUND");
  });

  it("refuses a robot that is not paused with CONFLICT", () => {
    expect(codeOf(() => resumeRobot(newState(), "robot-1"))).toBe("CONFLICT");
  });
});
