import { useBoardData } from "@your-org/board-sdk/widget";
import { useEffect, useRef, useState } from "react";
import { jobEvents } from "../jobs/jobEvents";
import { robotEvents } from "../robots/robotEvents";
import type { ActivityEvent, FeedEvent } from "./types";

const MAX_EVENTS = 50;

/** The newest events, newest first; undefined until the board has sent data. */
export function useActivity(): ActivityEvent[] | undefined {
  const jobs = useBoardData((data) => data.jobs);
  const robots = useBoardData((data) => data.robots);
  const previous = useRef<{ jobs: NonNullable<typeof jobs>; robots: NonNullable<typeof robots> }>(undefined);
  const nextId = useRef(0);
  const [events, setEvents] = useState<ActivityEvent[]>();

  useEffect(() => {
    if (!jobs || !robots) return;
    const before = previous.current;
    previous.current = { jobs, robots };
    let found: FeedEvent[];
    if (!before) {
      const text = `Connected — ${Object.keys(robots).length} robots, ${Object.keys(jobs).length} jobs`;
      found = [{ kind: "connected", text }];
    } else {
      found = [...jobEvents(before.jobs, jobs, robots), ...robotEvents(before.robots, robots)];
    }
    if (found.length === 0) return;
    const at = Date.now();
    const stamped = found.map((event): ActivityEvent => ({ ...event, id: nextId.current++, at }));
    setEvents((all) => [...stamped.reverse(), ...(all ?? [])].slice(0, MAX_EVENTS));
  }, [jobs, robots]);

  return events;
}
