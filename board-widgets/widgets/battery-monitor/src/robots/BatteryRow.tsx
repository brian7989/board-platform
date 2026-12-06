import { Badge, Box, Group, Progress, Text } from "@mantine/core";
import { IconBatteryCharging } from "@tabler/icons-react";
import type { Robot } from "@your-org/board-sdk/widget";
import { formatPercent } from "../lib/formatPercent";
import { batteryColor } from "./batteryColors";
import { robotStatusColors } from "./robotColors";
import { robotStatusLabels } from "./robotLabels";

export function BatteryRow({ robot }: { robot: Robot }) {
  return (
    <Group role="listitem" aria-label={`Battery ${robot.name}`} wrap="nowrap" gap="sm">
      <Text size="sm" fw={500} w={90} truncate>
        {robot.name}
      </Text>
      <Badge variant="light" color={robotStatusColors[robot.status]} w={84}>
        {robotStatusLabels[robot.status]}
      </Badge>
      <Progress
        flex={1}
        size="md"
        value={robot.battery * 100}
        color={batteryColor(robot.battery)}
        aria-label={`${robot.name} battery level`}
      />
      <Text size="sm" fw={600} w={40} ta="right">
        {formatPercent(robot.battery)}
      </Text>
      {robot.status === "charging" ? (
        <IconBatteryCharging size={18} color="var(--mantine-color-green-6)" aria-label="Charging" />
      ) : (
        <Box aria-hidden w={18} />
      )}
    </Group>
  );
}
