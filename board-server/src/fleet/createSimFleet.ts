import { diffBoardData, type Actions, type BoardData, type BoardPatch } from "@your-org/board-sdk/contract";
import { cancelJob, createJob } from "../domains/jobs/actions.js";
import { pauseRobot, resumeRobot } from "../domains/robots/actions.js";
import { createRng } from "../simulation/random.js";
import { createInitialState, type SimState } from "../simulation/state.js";
import { step } from "../simulation/step.js";
import { toBoardData } from "../simulation/toBoardData.js";

export type SimFleetOptions = { seed?: number; demand?: boolean; speed?: number };

export type SimFleet = {
  getSnapshot(): BoardData;
  /**
   * What changed from `prev` to `next`. The last pair is memoized, so subscribers that are in
   * step share one diff.
   */
  getPatch(prev: BoardData, next: BoardData): BoardPatch;
  /** The listener runs after every tick and action. Ticks run only while someone is subscribed. */
  subscribe(listener: () => void): () => void;
  actions: Actions;
  /** 0 pauses the simulation. */
  setSpeed(multiplier: number): void;
};

const TICK_MS = 100;

export function createSimFleet(options: SimFleetOptions = {}): SimFleet {
  const rng = createRng(options.seed ?? Date.now());
  let state: SimState = createInitialState({ demand: options.demand ?? true, now: Date.now() });
  let speed = options.speed ?? 1;
  let snapshot: { state: SimState; data: BoardData } | undefined;
  let timer: ReturnType<typeof setInterval> | undefined;
  let lastPatch: { prev: BoardData; next: BoardData; patch: BoardPatch } | undefined;
  const listeners = new Set<() => void>();

  const update = (next: SimState) => {
    state = next;
    listeners.forEach((listener) => listener());
  };
  const tick = () => {
    if (speed > 0) update(step(state, (TICK_MS / 1000) * speed, rng));
  };

  return {
    getSnapshot() {
      if (snapshot?.state !== state) snapshot = { state, data: toBoardData(state, snapshot?.data) };
      return snapshot.data;
    },
    getPatch(prev, next) {
      if (lastPatch?.prev !== prev || lastPatch.next !== next) lastPatch = { prev, next, patch: diffBoardData(prev, next) };
      return lastPatch.patch;
    },
    subscribe(listener) {
      listeners.add(listener);
      timer ??= setInterval(tick, TICK_MS);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          clearInterval(timer);
          timer = undefined;
        }
      };
    },
    setSpeed(multiplier) {
      speed = Math.max(0, multiplier);
    },
    actions: {
      jobs: {
        create: async (job) => {
          const created = createJob(state, job);
          update(created.state);
          return created.id;
        },
        cancel: async (jobId) => update(cancelJob(state, jobId)),
      },
      robots: {
        pause: async (robotId) => update(pauseRobot(state, robotId)),
        resume: async (robotId) => update(resumeRobot(state, robotId)),
      },
    },
  };
}
