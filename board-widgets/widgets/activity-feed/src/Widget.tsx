import { Text } from "@mantine/core";
import { ActivityList } from "./events/ActivityList";
import { useActivity } from "./events/useActivity";

export function Widget() {
  const events = useActivity();
  if (!events) return <Text p="md" c="dimmed">Loading activity…</Text>;
  return <ActivityList events={events} />;
}
