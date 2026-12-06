import type { Id, NewJob, OvermindData } from "@overmind/widget-sdk/types";
import {
  cancelJob,
  createJob,
  createSimState,
  pauseRobot,
  resumeRobot,
  type SimState,
  stepSimulation,
  toOvermindData,
} from "../domain/simulator.js";

export type SimFleetOptions = {
  seed?: number;
  demand?: boolean;
  speed?: number;
};

/**
 * Persistence / backend port for fleet state.
 * Replace `createSimFleetRepository` with a real database or fleet-manager client here.
 */
export type FleetRepository = {
  getSnapshot(): OvermindData;
  createJob(job: NewJob): Promise<Id>;
  cancelJob(jobId: Id): Promise<void>;
  pauseRobot(robotId: Id): Promise<void>;
  resumeRobot(robotId: Id): Promise<void>;
  reset(options?: SimFleetOptions): void;
  close(): void;
};

const TICK_MS = 100;

/** In-memory repository backed by the deterministic AMR simulator. */
export function createSimFleetRepository(initialOptions: SimFleetOptions = {}): FleetRepository {
  let state: SimState = createSimState({
    demand: initialOptions.demand ?? true,
    now: Date.now(),
  });
  let speed = initialOptions.speed ?? 1;
  let cached: { state: SimState; data: OvermindData } | undefined;

  const timer = setInterval(() => {
    if (speed > 0) {
      state = stepSimulation(state, (TICK_MS / 1000) * speed);
    }
  }, TICK_MS);

  return {
    getSnapshot() {
      if (cached?.state !== state) {
        cached = { state, data: toOvermindData(state) };
      }

      return cached.data;
    },

    async createJob(job) {
      const created = createJob(state, job);
      state = created.state;
      return created.id;
    },

    async cancelJob(jobId) {
      state = cancelJob(state, jobId);
    },

    async pauseRobot(robotId) {
      state = pauseRobot(state, robotId);
    },

    async resumeRobot(robotId) {
      state = resumeRobot(state, robotId);
    },

    reset(options = {}) {
      state = createSimState({ demand: options.demand ?? true, now: Date.now() });
      speed = options.speed ?? 1;
      cached = undefined;
    },

    close() {
      clearInterval(timer);
    },
  };
}
