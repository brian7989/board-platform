import type {
  Id,
  Job,
  JobStatus,
  Locations,
  NewJob,
  OvermindData,
  Requestor,
  Robot,
  RobotStatus,
} from "@overmind/widget-sdk/types";
import { OvermindError } from "./errors.js";
import { createLocations, createRequestors, createRobots } from "./fixtures.js";

const STAGE_DURATION_SECONDS = 2;
const DEMAND_INTERVAL_SECONDS = 4;
const MAX_DEMAND_ACTIVE_JOBS = 10;
const BATTERY_DRAIN_PER_SEC = 0.01;
const BATTERY_CHARGE_PER_SEC = 0.01;

const NEXT_STAGE: Partial<Record<JobStatus, JobStatus>> = {
  assigned: "pickingUp",
  pickingUp: "delivering",
  delivering: "done",
};

export type SimRobot = Robot & {
  pausedStatus?: RobotStatus;
};

export type SimJob = Job & {
  stageElapsed: number;
};

export type SimState = {
  locations: Locations;
  requestors: Record<Id, Requestor>;
  robots: Record<Id, SimRobot>;
  jobs: Record<Id, SimJob>;
  time: number;
  nextJobId: number;
  demand: boolean;
  demandElapsed: number;
};

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const roundBattery = (battery: number): number => Math.round(battery * 100) / 100;

export function createSimState(options: { demand?: boolean; now?: number } = {}): SimState {
  const locations = createLocations();
  return {
    locations,
    requestors: createRequestors(),
    robots: createRobots(locations),
    jobs: {},
    time: options.now ?? 0,
    nextJobId: 1,
    demand: options.demand ?? false,
    demandElapsed: 0,
  };
}

export function createJob(state: SimState, newJob: NewJob): { state: SimState; id: Id } {
  if (newJob.from === newJob.to) {
    throw new OvermindError("INVALID", "Origin and destination must be different.");
  }
  if (!state.requestors[newJob.requestorId]) {
    throw new OvermindError("NOT_FOUND", "Requestor not found.");
  }
  if (!state.locations.waypoints[newJob.from] || !state.locations.waypoints[newJob.to]) {
    throw new OvermindError("NOT_FOUND", "Waypoint not found.");
  }

  const id = `job-${state.nextJobId}`;
  const job: SimJob = {
    id,
    requestorId: newJob.requestorId,
    from: newJob.from,
    to: newJob.to,
    status: "queued",
    createdAt: state.time,
    stageElapsed: 0,
  };

  return {
    id,
    state: {
      ...state,
      jobs: { ...state.jobs, [id]: job },
      nextJobId: state.nextJobId + 1,
    },
  };
}

export function cancelJob(state: SimState, jobId: Id): SimState {
  const job = state.jobs[jobId];
  if (!job) {
    throw new OvermindError("NOT_FOUND", "Job not found.");
  }
  if (job.status === "done" || job.status === "cancelled") {
    throw new OvermindError("CONFLICT", "Job is already finished.");
  }

  const jobs = { ...state.jobs, [jobId]: { ...job, status: "cancelled" as const } };
  const robot = job.robotId ? state.robots[job.robotId] : undefined;
  if (!robot) {
    return { ...state, jobs };
  }

  const { jobId: _clearedJob, pausedStatus: _clearedPaused, ...rest } = robot;
  return {
    ...state,
    jobs,
    robots: { ...state.robots, [robot.id]: { ...rest, status: "idle" } },
  };
}

export function pauseRobot(state: SimState, robotId: Id): SimState {
  const robot = state.robots[robotId];
  if (!robot) {
    throw new OvermindError("NOT_FOUND", "Robot not found.");
  }
  if (robot.status === "paused") {
    throw new OvermindError("CONFLICT", "Robot is already paused.");
  }

  return {
    ...state,
    robots: {
      ...state.robots,
      [robotId]: { ...robot, status: "paused", pausedStatus: robot.status },
    },
  };
}

export function resumeRobot(state: SimState, robotId: Id): SimState {
  const robot = state.robots[robotId];
  if (!robot) {
    throw new OvermindError("NOT_FOUND", "Robot not found.");
  }
  if (robot.status !== "paused") {
    throw new OvermindError("CONFLICT", "Robot is not paused.");
  }

  const { pausedStatus, ...rest } = robot;
  return {
    ...state,
    robots: {
      ...state.robots,
      [robotId]: { ...rest, status: pausedStatus ?? "idle" },
    },
  };
}

function moveRobotToward(robot: SimRobot, target: { x: number; y: number }, t: number): SimRobot {
  const dx = target.x - robot.pose.position.x;
  const dy = target.y - robot.pose.position.y;
  const heading = dx === 0 && dy === 0 ? robot.pose.heading : Math.atan2(dy, dx);
  return {
    ...robot,
    pose: {
      position: {
        x: robot.pose.position.x + dx * t,
        y: robot.pose.position.y + dy * t,
      },
      heading,
    },
  };
}

export function stepSimulation(state: SimState, dtSeconds: number): SimState {
  if (dtSeconds <= 0) {
    return state;
  }

  const nextTime = state.time + dtSeconds * 1000;
  const robots: Record<Id, SimRobot> = { ...state.robots };
  const jobs: Record<Id, SimJob> = { ...state.jobs };

  // 1. Advance active jobs and move their assigned robots.
  for (const job of Object.values(jobs)) {
    const nextStage = NEXT_STAGE[job.status];
    if (!nextStage) {
      continue;
    }

    const robot = job.robotId ? robots[job.robotId] : undefined;
    if (robot?.status === "paused") {
      continue;
    }

    let status: JobStatus = job.status;
    let elapsed = job.stageElapsed + dtSeconds;

    while (elapsed >= STAGE_DURATION_SECONDS && status !== "done") {
      elapsed -= STAGE_DURATION_SECONDS;
      status = NEXT_STAGE[status] ?? "done";
    }

    jobs[job.id] = {
      ...job,
      status,
      stageElapsed: status === "done" ? 0 : elapsed,
    };

    if (!robot) {
      continue;
    }

    if (status === "done") {
      const { jobId: _cleared, ...rest } = robot;
      robots[robot.id] = { ...rest, status: "idle" };
    } else if (status === "pickingUp" || status === "delivering") {
      const targetId = status === "pickingUp" ? job.from : job.to;
      const target = state.locations.waypoints[targetId]?.position;
      if (target) {
        const remaining = Math.max(STAGE_DURATION_SECONDS - elapsed, dtSeconds);
        robots[robot.id] = moveRobotToward(robot, target, Math.min(1, dtSeconds / remaining));
      }
    }
  }

  // 2. Drain moving robots and recharge idle/charging robots.
  for (const robot of Object.values(robots)) {
    if (robot.status === "moving") {
      robots[robot.id] = {
        ...robot,
        battery: clamp01(robot.battery - BATTERY_DRAIN_PER_SEC * dtSeconds),
      };
    } else if (robot.status === "idle" || robot.status === "charging") {
      robots[robot.id] = {
        ...robot,
        battery: clamp01(robot.battery + BATTERY_CHARGE_PER_SEC * dtSeconds),
      };
    }
  }

  // 3. Optionally spawn deterministic demo demand.
  let nextJobId = state.nextJobId;
  let demandElapsed = state.demandElapsed + dtSeconds;
  if (state.demand) {
    const stations = Object.values(state.locations.waypoints).filter((w) => w.kind === "station");
    const stationRequestors = Object.values(state.requestors).filter((r) => r.kind === "station");
    while (demandElapsed >= DEMAND_INTERVAL_SECONDS) {
      demandElapsed -= DEMAND_INTERVAL_SECONDS;
      const activeCount = Object.values(jobs).filter(
        (j) => j.status !== "done" && j.status !== "cancelled",
      ).length;
      if (activeCount < MAX_DEMAND_ACTIVE_JOBS && stations.length >= 2) {
        const idx = nextJobId - 1;
        const requestor = stationRequestors[idx % stationRequestors.length];
        const from = stations[idx % stations.length];
        const to = stations[(idx + 1) % stations.length];
        if (requestor && from && to) {
          const id = `job-${nextJobId}`;
          jobs[id] = {
            id,
            requestorId: requestor.id,
            from: from.id,
            to: to.id,
            status: "queued",
            createdAt: nextTime,
            stageElapsed: 0,
          };
          nextJobId += 1;
        }
      }
    }
  } else {
    demandElapsed = 0;
  }

  // 4. Assign queued jobs to available idle robots.
  const idleRobots = Object.values(robots).filter((robot) => robot.status === "idle");
  for (const job of Object.values(jobs)) {
    if (job.status !== "queued") {
      continue;
    }
    const robot = idleRobots.shift();
    if (!robot) {
      break;
    }
    jobs[job.id] = { ...job, status: "assigned", robotId: robot.id, stageElapsed: 0 };
    robots[robot.id] = { ...robot, status: "moving", jobId: job.id };
  }

  return {
    ...state,
    robots,
    jobs,
    time: nextTime,
    nextJobId,
    demandElapsed,
  };
}

export function toOvermindData(state: SimState): OvermindData {
  const robots: Record<Id, Robot> = {};
  for (const r of Object.values(state.robots)) {
    robots[r.id] = {
      id: r.id,
      name: r.name,
      status: r.status,
      battery: roundBattery(r.battery),
      pose: { position: { ...r.pose.position }, heading: r.pose.heading },
      ...(r.jobId !== undefined ? { jobId: r.jobId } : {}),
    };
  }

  const jobs: Record<Id, Job> = {};
  for (const j of Object.values(state.jobs)) {
    jobs[j.id] = {
      id: j.id,
      requestorId: j.requestorId,
      from: j.from,
      to: j.to,
      status: j.status,
      createdAt: j.createdAt,
      ...(j.robotId !== undefined ? { robotId: j.robotId } : {}),
    };
  }

  return { locations: state.locations, robots, jobs, requestors: state.requestors };
}
