import { publicProcedure, router } from "../trpc.js";
import { idSchema, parseInput } from "../validate.js";

export const robotsRouter = router({
  list: publicProcedure.query(({ ctx }) => ctx.services.robots.listRobots()),

  pause: publicProcedure
    .input(parseInput(idSchema))
    .mutation(({ ctx, input }) => ctx.services.robots.pauseRobot(input)),

  resume: publicProcedure
    .input(parseInput(idSchema))
    .mutation(({ ctx, input }) => ctx.services.robots.resumeRobot(input)),
});
