import { publicProcedure, router } from "../trpc.js";
import { jobsRouter } from "./jobs.router.js";
import { locationsRouter } from "./locations.router.js";
import { robotsRouter } from "./robots.router.js";

export const appRouter = router({
  snapshot: publicProcedure.query(({ ctx }) => ({
    locations: ctx.services.locations.getLocations(),
    robots: ctx.services.robots.listRobots(),
    jobs: ctx.services.jobs.listJobs(),
    requestors: ctx.services.jobs.listRequestors(),
  })),
  locations: locationsRouter,
  robots: robotsRouter,
  jobs: jobsRouter,
});

export type AppRouter = typeof appRouter;
