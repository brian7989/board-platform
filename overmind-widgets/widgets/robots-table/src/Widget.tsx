import { Alert, Badge, Button, Group, Loader, Progress, Stack, Table, Text } from "@mantine/core";
import { type RobotStatus, useOvermindAction, useOvermindData } from "@overmind/widget-sdk";

const STATUS_META: Record<RobotStatus, { label: string; color: string }> = {
  idle: { label: "Idle", color: "gray" },
  moving: { label: "Moving", color: "indigo" },
  charging: { label: "Charging", color: "teal" },
  paused: { label: "Paused", color: "yellow" },
};

export function Widget() {
  const robots = useOvermindData((data) => data.robots);
  const pause = useOvermindAction((a) => a.pauseRobot);
  const resume = useOvermindAction((a) => a.resumeRobot);

  if (!robots) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">
          Loading robots…
        </Text>
      </Group>
    );
  }

  const error = pause.error ?? resume.error;
  const list = Object.values(robots);

  return (
    <Stack gap="xs" h="100%" p="xs">
      {error && (
        <Alert color="red" role="alert" p="xs">
          {error}
        </Alert>
      )}
      <Table verticalSpacing="xs" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Battery</Table.Th>
            <Table.Th>Job</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody role="list" aria-label="Robots">
          {list.map((robot) => {
            const pct = Math.round(robot.battery * 100);
            const meta = STATUS_META[robot.status];
            const paused = robot.status === "paused";

            return (
              <Table.Tr key={robot.id} role="listitem" aria-label={`Robot ${robot.name}`}>
                <Table.Td fw={500}>{robot.name}</Table.Td>
                <Table.Td>
                  <Badge color={meta.color} variant="light" size="sm">
                    {meta.label}
                  </Badge>
                </Table.Td>
                <Table.Td w={120}>
                  <Group gap="xs" wrap="nowrap">
                    <Progress
                      value={pct}
                      color={pct < 25 ? "red" : "indigo"}
                      size="sm"
                      flex={1}
                      aria-label={`${robot.name} battery`}
                    />
                    <Text size="xs" c="dimmed">
                      {pct}%
                    </Text>
                  </Group>
                </Table.Td>
                <Table.Td>{robot.jobId ?? "–"}</Table.Td>
                <Table.Td ta="right">
                  <Button
                    size="compact-xs"
                    variant="light"
                    color={paused ? "indigo" : "gray"}
                    loading={pause.pending || resume.pending}
                    onClick={() => {
                      if (paused) {
                        void resume.run(robot.id);
                      } else {
                        void pause.run(robot.id);
                      }
                    }}
                  >
                    {paused ? "Resume" : "Pause"}
                  </Button>
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
