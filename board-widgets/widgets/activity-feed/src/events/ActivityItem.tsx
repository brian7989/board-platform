import { Group, Text, ThemeIcon } from "@mantine/core";
import { relativeTime } from "../lib/relativeTime";
import { eventStyles } from "./eventStyles";
import type { ActivityEvent } from "./types";

export function ActivityItem({ event, now }: { event: ActivityEvent; now: number }) {
  const { color, icon: Icon } = eventStyles[event.kind];
  return (
    <Group role="listitem" wrap="nowrap" gap="xs" align="center">
      <ThemeIcon size="sm" radius="xl" variant="light" color={color}>
        <Icon size={12} aria-hidden />
      </ThemeIcon>
      <Text size="sm" flex={1} truncate>{event.text}</Text>
      <Text size="xs" c="dimmed" ta="right" miw={64}>{relativeTime(event.at, now)}</Text>
    </Group>
  );
}
