import { describe, expect, it } from "vitest";
import { OvermindError } from "./errors.js";
import { createLocations, createRequestors, createRobots } from "./fixtures.js";
import {
  cancelJob,
  createJob,
  createSimState,
  pauseRobot,
  resumeRobot,
  stepSimulation,
  toOvermindData,
} from "./simulator.js";

const validJob = { requestorId: "req-1", from: "wp-1", to: "wp-4" };

function expectOvermindError(
  fn: () => unknown,
  code: OvermindError["code"],
  message?: string,
): void {
  try {
    fn();
    expect.unreachable(`Expected OvermindError(${code})`);
  } catch (error) {
    expect(error).toBeInstanceOf(OvermindError);
    const overmindError = error as OvermindError;
    expect(overmindError.code).toBe(code);
    if (message !== undefined) {
      expect(overmindError.message).toBe(message);
    }
  }
}

describe("domain fixtures", () => {
  it("creates 12 waypoints (6 stations, 2 chargers, 4 junctions) and 17 edges", () => {
    const locations = createLocations();
    const waypoints = Object.values(locations.waypoints);
    expect(waypoints).toHaveLength(12);
    expect(waypoints.filter((w) => w.kind === "station")).toHaveLength(6);
    expect(waypoints.filter((w) => w.kind === "charger")).toHaveLength(2);
    expect(waypoints.filter((w) => w.kind === "junction")).toHaveLength(4);
    expect(Object.keys(locations.edges)).toHaveLength(17);
  });

  it("creates 4 requestors and 5 idle robots (AMR 1..AMR 5)", () => {
    const requestors = createRequestors();
    expect(Object.keys(requestors)).toEqual(["req-1", "req-2", "req-3", "req-4"]);

    const robots = createRobots();
    expect(Object.keys(robots)).toHaveLength(5);
    for (let i = 1; i <= 5; i++) {
      const robot = robots[`robot-${i}`];
      expect(robot).toBeDefined();
      expect(robot?.name).toBe(`AMR ${i}`);
      expect(robot?.status).toBe("idle");
      expect(robot?.battery).toBeGreaterThanOrEqual(0.5);
      expect(robot?.battery).toBeLessThanOrEqual(1);
      expect(robot?.pose).toEqual({
        position: { x: expect.any(Number), y: expect.any(Number) },
        heading: expect.any(Number),
      });
    }
  });
});

describe("job lifecycle and simulator state progression", () => {
  it("progresses a job through queued -> assigned -> pickingUp -> delivering -> done", () => {
    const initial = createSimState({ now: 1_000 });
    const created = createJob(initial, validJob);
    expect(created.id).toBe("job-1");
    expect(created.state.jobs["job-1"]?.status).toBe("queued");

    const assigned = stepSimulation(created.state, 0.1);
    expect(assigned.jobs["job-1"]?.status).toBe("assigned");
    const assignedRobotId = assigned.jobs["job-1"]?.robotId ?? "";
    expect(assignedRobotId).not.toBe("");
    expect(assigned.robots[assignedRobotId]?.status).toBe("moving");
    expect(assigned.robots[assignedRobotId]?.jobId).toBe("job-1");

    const pickingUp = stepSimulation(assigned, 2);
    expect(pickingUp.jobs["job-1"]?.status).toBe("pickingUp");
    expect(pickingUp.robots[assignedRobotId]?.status).toBe("moving");

    const delivering = stepSimulation(pickingUp, 2);
    expect(delivering.jobs["job-1"]?.status).toBe("delivering");
    expect(delivering.robots[assignedRobotId]?.status).toBe("moving");

    const done = stepSimulation(delivering, 2);
    expect(done.jobs["job-1"]?.status).toBe("done");
    expect(done.robots[assignedRobotId]?.status).toBe("idle");
    expect(done.robots[assignedRobotId]?.jobId).toBeUndefined();
  });

  it("keeps excess jobs queued until an idle robot becomes free", () => {
    let state = createSimState();
    for (let i = 0; i < 6; i++) {
      state = createJob(state, validJob).state;
    }

    state = stepSimulation(state, 0.1);
    for (let i = 1; i <= 5; i++) {
      expect(state.jobs[`job-${i}`]?.status).toBe("assigned");
    }
    expect(state.jobs["job-6"]?.status).toBe("queued");

    // Advance 6s so jobs 1..5 finish and free their robots, then job-6 gets assigned.
    state = stepSimulation(state, 6);
    expect(state.jobs["job-1"]?.status).toBe("done");
    expect(state.jobs["job-6"]?.status).toBe("assigned");
  });
});

describe("battery drain and charging", () => {
  it("drains battery while moving and recharges while idle or charging, clamped to [0, 1]", () => {
    let state = createSimState();
    const r1 = state.robots["robot-1"];
    const r2 = state.robots["robot-2"];
    const r3 = state.robots["robot-3"];
    expect(r1 && r2 && r3).toBeTruthy();
    if (!r1 || !r2 || !r3) {
      return;
    }

    state = {
      ...state,
      robots: {
        ...state.robots,
        "robot-1": { ...r1, battery: 0.5 },
        "robot-2": { ...r2, battery: 0.99 },
        "robot-3": { ...r3, status: "charging", battery: 0.4 },
      },
    };

    // Assign job-1 to robot-1 (first idle robot; robot-3 is charging).
    state = createJob(state, validJob).state;
    state = stepSimulation(state, 0.1);
    expect(state.jobs["job-1"]?.robotId).toBe("robot-1");
    const movingStartBattery = state.robots["robot-1"]?.battery ?? 0;
    const chargingStartBattery = state.robots["robot-3"]?.battery ?? 0;

    // Step 4s while robot-1 is moving, robot-2 is idle near full, robot-3 is charging.
    state = stepSimulation(state, 4);
    expect(state.robots["robot-1"]?.battery).toBeCloseTo(movingStartBattery - 0.04, 5);
    expect(state.robots["robot-2"]?.battery).toBe(1);
    expect(state.robots["robot-3"]?.battery).toBeCloseTo(chargingStartBattery + 0.04, 5);

    // Draining past 0 while still moving clamps at 0.
    const currentR1 = state.robots["robot-1"];
    if (!currentR1) {
      return;
    }
    const lowState = {
      ...state,
      robots: {
        ...state.robots,
        "robot-1": { ...currentR1, battery: 0.005 },
      },
    };
    const drained = stepSimulation(lowState, 1);
    expect(drained.robots["robot-1"]?.status).toBe("moving");
    expect(drained.robots["robot-1"]?.battery).toBe(0);
  });
});

describe("create, cancel, pause, and resume actions and refusals", () => {
  it("refuses invalid job creation inputs", () => {
    const state = createSimState();
    expectOvermindError(
      () => createJob(state, { requestorId: "req-1", from: "wp-1", to: "wp-1" }),
      "INVALID",
      "Origin and destination must be different.",
    );
    expectOvermindError(
      () => createJob(state, { requestorId: "req-99", from: "wp-1", to: "wp-2" }),
      "NOT_FOUND",
      "Requestor not found.",
    );
    expectOvermindError(
      () => createJob(state, { requestorId: "req-1", from: "wp-99", to: "wp-2" }),
      "NOT_FOUND",
      "Waypoint not found.",
    );
    expectOvermindError(
      () => createJob(state, { requestorId: "req-1", from: "wp-1", to: "wp-99" }),
      "NOT_FOUND",
      "Waypoint not found.",
    );
  });

  it("cancels queued and active jobs, freeing assigned robots, and refuses invalid cancels", () => {
    const state = createSimState();
    expectOvermindError(() => cancelJob(state, "job-99"), "NOT_FOUND", "Job not found.");

    const queued = createJob(state, validJob).state;
    const cancelledQueued = cancelJob(queued, "job-1");
    expect(cancelledQueued.jobs["job-1"]?.status).toBe("cancelled");
    expectOvermindError(
      () => cancelJob(cancelledQueued, "job-1"),
      "CONFLICT",
      "Job is already finished.",
    );

    const assigned = stepSimulation(queued, 0.1);
    const robotId = assigned.jobs["job-1"]?.robotId ?? "";
    const cancelledActive = cancelJob(assigned, "job-1");
    expect(cancelledActive.jobs["job-1"]?.status).toBe("cancelled");
    expect(cancelledActive.robots[robotId]?.status).toBe("idle");
    expect(cancelledActive.robots[robotId]?.jobId).toBeUndefined();

    const finished = stepSimulation(assigned, 6);
    expect(finished.jobs["job-1"]?.status).toBe("done");
    expectOvermindError(() => cancelJob(finished, "job-1"), "CONFLICT", "Job is already finished.");
  });

  it("pauses and resumes robots, freezing work while paused, and refuses invalid transitions", () => {
    let state = createSimState();
    expectOvermindError(() => pauseRobot(state, "robot-99"), "NOT_FOUND", "Robot not found.");
    expectOvermindError(() => resumeRobot(state, "robot-99"), "NOT_FOUND", "Robot not found.");
    expectOvermindError(() => resumeRobot(state, "robot-1"), "CONFLICT", "Robot is not paused.");

    // Pause idle robot then resume -> idle.
    const pausedIdle = pauseRobot(state, "robot-1");
    expect(pausedIdle.robots["robot-1"]?.status).toBe("paused");
    expectOvermindError(
      () => pauseRobot(pausedIdle, "robot-1"),
      "CONFLICT",
      "Robot is already paused.",
    );
    expect(resumeRobot(pausedIdle, "robot-1").robots["robot-1"]?.status).toBe("idle");

    // Pause moving robot -> freezes job stage & battery until resumed.
    state = createJob(state, validJob).state;
    state = stepSimulation(state, 0.1);
    const robotId = state.jobs["job-1"]?.robotId ?? "";
    const batteryBeforePause = state.robots[robotId]?.battery;

    const pausedMoving = pauseRobot(state, robotId);
    const afterWait = stepSimulation(pausedMoving, 4);
    expect(afterWait.jobs["job-1"]?.status).toBe("assigned");
    expect(afterWait.robots[robotId]?.status).toBe("paused");
    expect(afterWait.robots[robotId]?.battery).toBe(batteryBeforePause);

    const resumed = resumeRobot(afterWait, robotId);
    expect(resumed.robots[robotId]?.status).toBe("moving");
    const progressed = stepSimulation(resumed, 2);
    expect(progressed.jobs["job-1"]?.status).toBe("pickingUp");
  });
});

describe("toOvermindData projection", () => {
  it("projects OvermindData cleanly without leaking internal fields and rounds battery", () => {
    let state = createSimState({ now: 5_000 });
    state = createJob(state, validJob).state;
    state = stepSimulation(state, 0.123);
    state = pauseRobot(state, "robot-1");

    const data = toOvermindData(state);
    expect(Object.keys(data).sort()).toEqual(["jobs", "locations", "requestors", "robots"]);

    const robot1 = data.robots["robot-1"];
    expect(robot1).toBeDefined();
    expect(robot1).not.toHaveProperty("pausedStatus");
    const rawBattery = state.robots["robot-1"]?.battery ?? 0;
    expect(robot1?.battery).toBe(Math.round(rawBattery * 100) / 100);

    const job1 = data.jobs["job-1"];
    expect(job1).toBeDefined();
    expect(job1).not.toHaveProperty("stageElapsed");
    expect(job1?.createdAt).toBe(5_000);

    const robot2 = data.robots["robot-2"];
    expect(robot2).toBeDefined();
    if (robot2) {
      expect("jobId" in robot2).toBe(false);
    }
  });
});
