import { useSyncExternalStore } from "react";
import { Badge, Group, Stack, Title } from "@mantine/core";
import { fleet } from "../fleet";
import { LayoutGrid } from "../layout/LayoutGrid";

// The board fills the window exactly; widgets scroll inside their own frames if they need to.
export function App() {
  const data = useSyncExternalStore(fleet.subscribe, fleet.getSnapshot);
  return (
    <Stack h="100vh" mih={640} gap="sm" p="sm" bg="gray.0">
      <Group justify="space-between" component="header">
        <Title order={1} size="h4">Fleet board</Title>
        <Badge variant="dot" color={data ? "green" : "yellow"}>{data ? "Live" : "Connecting"}</Badge>
      </Group>
      <LayoutGrid />
    </Stack>
  );
}
