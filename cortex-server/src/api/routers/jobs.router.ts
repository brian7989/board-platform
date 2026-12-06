import { publicProcedure, router } from "../trpc.js";
import { idSchema, newJobSchema, parseInput } from "../validate.js";

export const jobsRouter = router({
  list: publicProcedure.query(({ ctx }) => ctx.services.jobs.listJobs()),

  requestors: publicProcedure.query(({ ctx }) => ctx.services.jobs.listRequestors()),

  create: publicProcedure
    .input(parseInput(newJobSchema))
    .mutation(({ ctx, input }) => ctx.services.jobs.createJob(input)),

  cancel: publicProcedure
    .input(parseInput(idSchema))
    .mutation(({ ctx, input }) => ctx.services.jobs.cancelJob(input)),
});
