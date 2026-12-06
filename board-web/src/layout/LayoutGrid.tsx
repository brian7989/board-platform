import { Box, Button, Card, Group, Text } from "@mantine/core";
import { WidgetFrame } from "@your-org/board-sdk/board";
import { useFleet } from "../fleet/useFleet";
import { useLayout } from "./useLayout";

/** A 3 × 5 grid that fills the space it's given, so the board never scrolls. */
export function LayoutGrid() {
  const { entries, remove } = useLayout();
  const { data, actions } = useFleet();
  return (
    <Box
      component="main"
      display="grid"
      flex={1}
      mih={0}
      style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gridTemplateRows: "repeat(5, minmax(0, 1fr))", gap: 12 }}
    >
      {entries.map((entry) => (
        <Card
          key={entry.id}
          component="section"
          aria-label={entry.title}
          withBorder
          padding="xs"
          mih={0}
          style={{ gridColumn: `span ${entry.columns ?? 1}`, gridRow: `span ${entry.rows ?? 1}` }}
        >
          <Group justify="space-between" mb={4} wrap="nowrap">
            <Text fw={600} size="sm">{entry.title}</Text>
            <Button variant="subtle" color="gray" size="compact-xs" onClick={() => remove(entry.id)}>
              Remove
            </Button>
          </Group>
          <Box flex={1} mih={0}>
            <WidgetFrame src={entry.src} title={entry.title} data={data} actions={actions} height="100%" />
          </Box>
        </Card>
      ))}
    </Box>
  );
}
