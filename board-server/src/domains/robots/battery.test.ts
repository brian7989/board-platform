import { describe, expect, it } from "vitest";
import { newState, withRobot } from "../../simulation/testState.js";
import { updateBatteries } from "./battery.js";

describe("updateBatteries", () => {
  it("drains 0.5% per meter driven", () => {
    const state = withRobot(newState(), "robot-1", { battery: 0.8, drivenMeters: 10 });
    const robot = updateBatteries(state, 0.1).robots["robot-1"]!;
    expect(robot.battery).toBeCloseTo(0.75);
    expect(robot.drivenMeters).toBe(0);
  });

  it("sends a low idle robot to the nearest charger", () => {
    const state = withRobot(newState(), "robot-1", { battery: 0.15 }); // at wp-2; wp-5 is the nearest charger
    const robot = updateBatteries(state, 0.1).robots["robot-1"]!;
    expect(robot.status).toBe("moving");
    expect(robot.route.at(-1)).toBe("wp-5");
  });

  it("starts charging at once when already at a charger", () => {
    const state = withRobot(newState(), "robot-3", { battery: 0.1 }); // robot-3 is at wp-5, a charger
    expect(updateBatteries(state, 0.1).robots["robot-3"]!.status).toBe("charging");
  });

  it("charges 5% per second, then becomes idle at 100%", () => {
    let state = withRobot(newState(), "robot-3", { battery: 0.9, status: "charging" });
    state = updateBatteries(state, 1);
    expect(state.robots["robot-3"]!.battery).toBeCloseTo(0.95);
    state = updateBatteries(state, 2);
    expect(state.robots["robot-3"]).toMatchObject({ battery: 1, status: "idle" });
  });

  it("does not send a robot with a job to charge", () => {
    const state = withRobot(newState(), "robot-1", { battery: 0.1, jobId: "job-1" });
    expect(updateBatteries(state, 0.1)).toBe(state);
  });
});
