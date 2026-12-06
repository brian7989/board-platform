import { Badge, Box, Container, Group, Title } from "@mantine/core";
import { useFleet } from "../fleet/useFleet";
import { LayoutGrid } from "../layout/LayoutGrid";

export function App() {
  const { data } = useFleet();
  return (
    <Box mih="100vh" bg="gray.0">
      <Container size="xl" py="md">
        <Group justify="space-between" mb="md" component="header">
          <Title order={1} size="h3">Fleet board</Title>
          <Badge variant="dot" color={data ? "green" : "yellow"}>{data ? "Live" : "Connecting"}</Badge>
        </Group>
        <LayoutGrid />
      </Container>
    </Box>
  );
}
