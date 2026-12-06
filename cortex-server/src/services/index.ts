import type { FleetRepository } from "../repositories/fleet.repository.js";
import { createJobService, type JobService } from "./job.service.js";
import { createLocationService, type LocationService } from "./location.service.js";
import { createRobotService, type RobotService } from "./robot.service.js";

export type Services = {
  locations: LocationService;
  robots: RobotService;
  jobs: JobService;
};

export function createServices(fleetRepo: FleetRepository): Services {
  return {
    locations: createLocationService(fleetRepo),
    robots: createRobotService(fleetRepo),
    jobs: createJobService(fleetRepo),
  };
}
