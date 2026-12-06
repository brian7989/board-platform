import type { Id, Robot } from "@brian7989/cortex-widget-sdk/types";
import type { FleetRepository } from "../repositories/fleet.repository.js";

export type RobotService = {
  listRobots(): Readonly<Record<Id, Robot>>;
  pauseRobot(robotId: Id): Promise<void>;
  resumeRobot(robotId: Id): Promise<void>;
};

export function createRobotService(fleetRepo: FleetRepository): RobotService {
  return {
    listRobots: () => fleetRepo.getSnapshot().robots,
    pauseRobot: (robotId) => fleetRepo.pauseRobot(robotId),
    resumeRobot: (robotId) => fleetRepo.resumeRobot(robotId),
  };
}
