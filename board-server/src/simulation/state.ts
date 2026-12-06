import type { Floor, Id, Job, Requestor, RobotStatus, Vec2 } from "@your-org/board-sdk/contract";
import { createFloor } from "../domains/floor/fixture.js";
import { createRequestors } from "../domains/jobs/fixture.js";
import { createRobots } from "../domains/robots/fixture.js";

/** A robot as the simulation sees it: the contract fields plus internal ones. */
export type SimRobot = {
  id: Id;
  name: string;
  status: RobotStatus;
  position: Vec2;
  heading: number;
  battery: number;
  jobId?: Id;
  /** The waypoint the robot is at, or last passed. */
  waypointId: Id;
  /** Waypoints still to visit; the first is the one it drives toward. */
  route: Id[];
  /** What a paused robot was doing, restored on resume. */
  pausedStatus?: RobotStatus;
  /** Meters driven this tick; the battery step turns it into drain. */
  drivenMeters: number;
};

export type SimState = {
  floor: Floor;
  requestors: Record<Id, Requestor>;
  robots: Record<Id, SimRobot>;
  jobs: Record<Id, Job>;
  demand: boolean;
  /** Milliseconds since the epoch, advanced by the simulation. */
  time: number;
  nextJobNumber: number;
};

export function createInitialState(options: { demand: boolean; now: number }): SimState {
  const floor = createFloor();
  return {
    floor,
    requestors: createRequestors(),
    robots: createRobots(floor),
    jobs: {},
    demand: options.demand,
    time: options.now,
    nextJobNumber: 1,
  };
}
