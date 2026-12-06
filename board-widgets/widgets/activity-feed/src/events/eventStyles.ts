import { IconBatteryCharging, IconBolt, IconCheck, IconPackage, IconPlayerPause, IconPlayerPlay, IconPlugConnected, IconPlus, IconTruckDelivery, IconUserCheck, IconX } from "@tabler/icons-react";
import type { EventKind } from "./types";

export const eventStyles: Record<EventKind, { color: string; icon: typeof IconPlus }> = {
  connected: { color: "gray", icon: IconPlugConnected },
  jobCreated: { color: "indigo", icon: IconPlus },
  jobAssigned: { color: "blue", icon: IconUserCheck },
  jobPickingUp: { color: "cyan", icon: IconPackage },
  jobDelivering: { color: "teal", icon: IconTruckDelivery },
  jobDone: { color: "green", icon: IconCheck },
  jobCancelled: { color: "red", icon: IconX },
  robotPaused: { color: "yellow", icon: IconPlayerPause },
  robotResumed: { color: "lime", icon: IconPlayerPlay },
  robotCharging: { color: "orange", icon: IconBatteryCharging },
  robotCharged: { color: "green", icon: IconBolt },
};
