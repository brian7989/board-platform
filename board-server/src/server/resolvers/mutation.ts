import { BoardError, genericMessages, type Job, type Robot } from "@your-org/board-sdk/contract";
import { schemas } from "@your-org/board-sdk/schemas";
import type { MutationResolvers } from "../../generated/graphql.js";
import type { Context } from "../context.js";

/** Validates widget-style arguments with the shared zod schemas. */
function parseArgs<T>(schema: { safeParse(raw: unknown): { success: true; data: T } | { success: false } }, raw: unknown[]): T {
  const result = schema.safeParse(raw);
  if (!result.success) throw new BoardError("INVALID", genericMessages.INVALID);
  return result.data;
}

function found<T>(item: T | undefined): T {
  if (!item) throw new BoardError("FAILED", genericMessages.FAILED);
  return item;
}

const job = ({ fleet }: Context, id: string): Job => found(fleet.getSnapshot().jobs[id]);
const robot = ({ fleet }: Context, id: string): Robot => found(fleet.getSnapshot().robots[id]);

export const Mutation: MutationResolvers = {
  createJob: async (_, { input }, context) => {
    const [newJob] = parseArgs(schemas.jobs.create, [input]);
    return job(context, await context.fleet.actions.jobs.create(newJob));
  },
  cancelJob: async (_, { jobId }, context) => {
    const [id] = parseArgs(schemas.jobs.cancel, [jobId]);
    await context.fleet.actions.jobs.cancel(id);
    return job(context, id);
  },
  pauseRobot: async (_, { robotId }, context) => {
    const [id] = parseArgs(schemas.robots.pause, [robotId]);
    await context.fleet.actions.robots.pause(id);
    return robot(context, id);
  },
  resumeRobot: async (_, { robotId }, context) => {
    const [id] = parseArgs(schemas.robots.resume, [robotId]);
    await context.fleet.actions.robots.resume(id);
    return robot(context, id);
  },
};
