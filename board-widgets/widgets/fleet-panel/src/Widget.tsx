import { Group, Loader, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { JobList } from "./jobs/JobList";
import { NewJobForm } from "./jobs/NewJobForm";
import { RobotList } from "./robots/RobotList";

export function Widget() {
  const loaded = useBoardData((data) => data.robots) !== undefined;
  if (!loaded) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">Loading fleet…</Text>
      </Group>
    );
  }
  return (
    <SimpleGrid cols={2} spacing="md" h="100%" p="xs">
      <Stack gap="xs" mih={0} h="100%">
        <Title order={5}>Jobs</Title>
        <NewJobForm />
        <JobList />
      </Stack>
      <Stack gap="xs" mih={0} h="100%">
        <Title order={5}>Robots</Title>
        <RobotList />
      </Stack>
    </SimpleGrid>
  );
}
