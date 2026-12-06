import type { BoardData } from "@your-org/board-sdk/contract";
import type { FeedEvent } from "../events/types";

type Robots = BoardData["robots"];

const FULL = 0.99;

/** Events for what changed between two robot slices. */
export function robotEvents(prev: Robots, next: Robots): FeedEvent[] {
  const events: FeedEvent[] = [];
  for (const robot of Object.values(next)) {
    const before = prev[robot.id];
    if (!before || before.status === robot.status) continue;
    const { name } = robot;
    if (robot.status === "paused") events.push({ kind: "robotPaused", text: `${name} paused` });
    else if (before.status === "paused") events.push({ kind: "robotResumed", text: `${name} resumed` });
    if (robot.status === "charging") events.push({ kind: "robotCharging", text: `${name} started charging` });
    else if (before.status === "charging" && robot.battery >= FULL) {
      events.push({ kind: "robotCharged", text: `${name} fully charged` });
    }
  }
  return events;
}
