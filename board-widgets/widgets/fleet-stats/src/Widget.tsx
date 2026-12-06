import { Group, Loader, SimpleGrid, Text } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { JobsDoneStat } from "./jobs/JobsDoneStat";
import { JobsInProgressStat } from "./jobs/JobsInProgressStat";
import { BatteryStat } from "./robots/BatteryStat";
import { RobotsActiveStat } from "./robots/RobotsActiveStat";

export function Widget() {
  const loaded = useBoardData((data) => data.robots) !== undefined;
  if (!loaded) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">Loading stats…</Text>
      </Group>
    );
  }
  return (
    <SimpleGrid cols={4} spacing="xs" h="100%" p="xs">
      <RobotsActiveStat />
      <JobsInProgressStat />
      <JobsDoneStat />
      <BatteryStat />
    </SimpleGrid>
  );
}
