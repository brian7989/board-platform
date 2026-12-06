import { Group, Loader, Stack, Text } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { JobList } from "./jobs/JobList";
import { NewJobForm } from "./jobs/NewJobForm";

export function Widget() {
  const loaded = useBoardData((data) => data.jobs) !== undefined;
  if (!loaded) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">Loading jobs…</Text>
      </Group>
    );
  }
  return (
    <Stack gap="xs" h="100%" p="xs">
      <NewJobForm />
      <JobList />
    </Stack>
  );
}
