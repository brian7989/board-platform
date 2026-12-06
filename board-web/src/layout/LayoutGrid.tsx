import { Button, Card, Group, SimpleGrid, Text } from "@mantine/core";
import { WidgetFrame } from "@your-org/board-sdk/board";
import { useFleet } from "../fleet/useFleet";
import { useLayout } from "./useLayout";

export function LayoutGrid() {
  const { entries, remove } = useLayout();
  const { data, actions } = useFleet();
  return (
    <SimpleGrid component="main" cols={2} spacing="md">
      {entries.map((entry) => (
        <Card
          key={entry.id}
          component="section"
          aria-label={entry.title}
          withBorder
          padding="sm"
          miw={0}
          style={entry.wide ? { gridColumn: "span 2" } : undefined}
        >
          <Group justify="space-between" mb="xs">
            <Text fw={600}>{entry.title}</Text>
            <Button variant="subtle" color="gray" size="compact-sm" onClick={() => remove(entry.id)}>
              Remove
            </Button>
          </Group>
          <WidgetFrame src={entry.src} title={entry.title} data={data} actions={actions} height={entry.height} />
        </Card>
      ))}
    </SimpleGrid>
  );
}
