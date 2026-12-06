import { Card, Group, Loader, SimpleGrid, Text } from "@mantine/core";
import { useOvermindData } from "@overmind/widget-sdk";

type StatTileProps = {
  label: string;
  value: string;
  hint: string;
};

function StatTile({ label, value, hint }: StatTileProps) {
  return (
    <Card withBorder padding="xs" aria-label={label}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <Text fw={700} size="lg">
        {value}
      </Text>
      <Text size="xs" c="dimmed">
        {hint}
      </Text>
    </Card>
  );
}

export function Widget() {
  const robots = useOvermindData((data) => data.robots);
  const jobs = useOvermindData((data) => data.jobs);

  if (!robots || !jobs) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">
          Loading stats…
        </Text>
      </Group>
    );
  }

  const robotList = Object.values(robots);
  const jobList = Object.values(jobs);
  const moving = robotList.filter((r) => r.status === "moving").length;
  const inProgress = jobList.filter((j) => j.status !== "done" && j.status !== "cancelled").length;
  const done = jobList.filter((j) => j.status === "done").length;
  const avgBattery = robotList.length
    ? Math.round((robotList.reduce((sum, r) => sum + r.battery, 0) / robotList.length) * 100)
    : 0;

  return (
    <SimpleGrid cols={4} spacing="xs" p="xs" h="100%">
      <StatTile label="Robots active" value={`${moving} / ${robotList.length}`} hint="moving" />
      <StatTile label="Jobs active" value={String(inProgress)} hint="in progress" />
      <StatTile label="Jobs done" value={String(done)} hint="completed" />
      <StatTile label="Average battery" value={`${avgBattery}%`} hint="across fleet" />
    </SimpleGrid>
  );
}
