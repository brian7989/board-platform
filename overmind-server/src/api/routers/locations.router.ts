import { publicProcedure, router } from "../trpc.js";

export const locationsRouter = router({
  get: publicProcedure.query(({ ctx }) => ctx.services.locations.getLocations()),
});
