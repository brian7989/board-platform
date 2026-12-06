import { Badge, Group, NativeSelect, Paper, Progress, Stack, Text } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { formatPercent } from "../lib/formatPercent";
import { batteryColor } from "./batteryColors";
import { PauseButton } from "./PauseButton";
import { robotStatusColors } from "./robotColors";
import { robotStatusLabels } from "./robotLabels";
import { useSelection } from "./selection";

export function RobotCard() {
  const robots = useBoardData((data) => data.robots);
  const selectedId = useSelection((state) => state.selectedRobotId);
  const select = useSelection((state) => state.select);

  const list = useMemo(() => Object.values(robots ?? {}), [robots]);
  const options = useMemo(() => list.map((r) => ({ value: r.id, label: r.name })), [list]);
  const robot = (selectedId !== undefined ? robots?.[selectedId] : undefined) ?? list[0];
  if (!robot) return null;

  return (
    <Paper pos="absolute" top={8} left={8} w={200} p="xs" shadow="sm" withBorder>
      <Stack gap={6}>
        <NativeSelect
          label="Robot"
          size="xs"
          data={options}
          value={robot.id}
          onChange={(event) => select(event.currentTarget.value)}
        />
        <Group justify="space-between">
          <Badge variant="light" color={robotStatusColors[robot.status]}>
            {robotStatusLabels[robot.status]}
          </Badge>
          <Text size="xs" c="dimmed">
            Job: {robot.jobId ?? "none"}
          </Text>
        </Group>
        <Group gap="xs" wrap="nowrap">
          <Progress
            flex={1}
            size="sm"
            value={robot.battery * 100}
            color={batteryColor(robot.battery)}
            aria-label="Battery"
          />
          <Text size="xs" fw={600}>
            {formatPercent(robot.battery)}
          </Text>
        </Group>
        <PauseButton robotId={robot.id} paused={robot.status === "paused"} />
      </Stack>
    </Paper>
  );
}
