import { Badge, Button, Group, Progress, Table, Text } from "@mantine/core";
import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { formatPercent } from "../lib/formatPercent";
import { batteryColor, robotStatusColors } from "./robotColors";
import { robotStatusLabels } from "./robotLabels";

export function RobotRow({ robotId }: { robotId: string }) {
  const robot = useBoardData((data) => data.robots[robotId]);
  const pause = useBoardAction(actions.robots.pause);
  const resume = useBoardAction(actions.robots.resume);
  if (!robot) return null;

  const paused = robot.status === "paused";
  const toggle = paused ? resume : pause;
  return (
    <Table.Tr role="listitem" aria-label={`Robot ${robot.name}`}>
      <Table.Td fw={500}>{robot.name}</Table.Td>
      <Table.Td>
        <Badge size="sm" variant="light" color={robotStatusColors[robot.status]}>
          {robotStatusLabels[robot.status]}
        </Badge>
      </Table.Td>
      <Table.Td>
        <Group gap={6} wrap="nowrap">
          <Progress
            w={40}
            size="sm"
            value={robot.battery * 100}
            color={batteryColor(robot.battery)}
            aria-label={`${robot.name} battery`}
          />
          <Text size="xs">{formatPercent(robot.battery)}</Text>
        </Group>
      </Table.Td>
      <Table.Td>{robot.jobId ?? "–"}</Table.Td>
      <Table.Td>
        <Button size="compact-xs" variant="default" disabled={toggle.pending} onClick={() => toggle.run(robotId)}>
          {paused ? "Resume" : "Pause"}
        </Button>
        {toggle.error && <Text role="alert" size="xs" c="red">{toggle.error}</Text>}
      </Table.Td>
    </Table.Tr>
  );
}
