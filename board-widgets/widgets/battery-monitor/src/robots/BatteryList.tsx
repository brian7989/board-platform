import { Badge, Group, Stack, Text } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { LOW_BATTERY } from "./batteryColors";
import { BatteryRow } from "./BatteryRow";

export function BatteryList() {
  const robots = useBoardData((data) => data.robots);
  const sorted = useMemo(
    () => Object.values(robots ?? {}).sort((a, b) => a.battery - b.battery),
    [robots],
  );
  const lowCount = useMemo(() => sorted.filter((r) => r.battery < LOW_BATTERY).length, [sorted]);

  if (!robots) {
    return (
      <Text size="sm" c="dimmed">
        Loading batteries…
      </Text>
    );
  }

  return (
    <Stack gap="sm">
      {/* The board card already shows the title; the badge sums up the state. */}
      <Group justify="flex-end">
        {lowCount > 0 ? (
          <Badge color="red">{lowCount} low</Badge>
        ) : (
          <Badge color="green" variant="light">
            All healthy
          </Badge>
        )}
      </Group>
      <Stack gap="xs" role="list" aria-label="Batteries">
        {sorted.map((robot) => (
          <BatteryRow key={robot.id} robot={robot} />
        ))}
      </Stack>
    </Stack>
  );
}
