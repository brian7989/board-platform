import { ColorSwatch, Group, Paper, Stack, Text } from "@mantine/core";
import type { RobotStatus, Waypoint } from "@your-org/board-sdk/widget";
import { waypointColors } from "../floor/waypointColors";
import { waypointLabels } from "../floor/waypointLabels";
import { robotStatusColors } from "../robots/robotColors";
import { robotStatusLabels } from "../robots/robotLabels";

const statuses = Object.keys(robotStatusLabels) as RobotStatus[];
const kinds = Object.keys(waypointLabels) as Waypoint["kind"][];

function Entry({ color, label }: { color: string; label: string }) {
  return (
    <Group gap={6} wrap="nowrap">
      <ColorSwatch color={color} size={10} withShadow={false} />
      <Text size="xs">{label}</Text>
    </Group>
  );
}

export function Legend() {
  return (
    <Paper pos="absolute" bottom={8} right={8} p="xs" shadow="sm" withBorder aria-label="Legend">
      <Group gap="md" align="flex-start" wrap="nowrap">
        <Stack gap={2}>
          <Text size="xs" c="dimmed" fw={600}>
            Robots
          </Text>
          {statuses.map((status) => (
            <Entry key={status} color={robotStatusColors[status]} label={robotStatusLabels[status]} />
          ))}
        </Stack>
        <Stack gap={2}>
          <Text size="xs" c="dimmed" fw={600}>
            Waypoints
          </Text>
          {kinds.map((kind) => (
            <Entry key={kind} color={waypointColors[kind]} label={waypointLabels[kind]} />
          ))}
        </Stack>
      </Group>
    </Paper>
  );
}
