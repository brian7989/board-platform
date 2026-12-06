import { ScrollArea, Stack } from "@mantine/core";
import { useNow } from "../lib/useNow";
import { ActivityItem } from "./ActivityItem";
import type { ActivityEvent } from "./types";

export function ActivityList({ events }: { events: ActivityEvent[] }) {
  const now = useNow();
  return (
    <ScrollArea h="100vh" type="auto">
      <Stack role="list" aria-label="Activity" gap="xs" p="sm">
        {events.map((event) => (
          <ActivityItem key={event.id} event={event} now={now} />
        ))}
      </Stack>
    </ScrollArea>
  );
}
