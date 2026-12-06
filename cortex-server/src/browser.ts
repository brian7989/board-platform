import { appRouter } from "./api/routers/index.js";
import { createSimFleetRepository, type SimFleetOptions } from "./repositories/fleet.repository.js";
import { createServices } from "./services/index.js";

/** Runs the whole backend (router → services → repository → simulator) inside the page. */
export function createBrowserBackend(options?: SimFleetOptions) {
  const services = createServices(createSimFleetRepository(options));

  return {
    router: appRouter,
    createContext: async () => ({ services }),
  };
}
