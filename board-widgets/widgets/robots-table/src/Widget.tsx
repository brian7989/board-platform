import { Group, Loader, Stack, Text } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { RobotList } from "./robots/RobotList";

export function Widget() {
  const loaded = useBoardData((data) => data.robots) !== undefined;
  if (!loaded) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">Loading robots…</Text>
      </Group>
    );
  }
  return (
    <Stack gap="xs" h="100%" p="xs">
      <RobotList />
    </Stack>
  );
}
