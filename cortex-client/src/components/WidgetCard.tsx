import { Button, Card, Text } from "@mantine/core";
import type { LayoutEntry } from "@/App";
import styles from "@/components/WidgetCard.module.css";
import { WidgetFrame } from "@/components/WidgetFrame";

type WidgetCardProps = {
  entry: LayoutEntry;
  onRemove: (id: string) => void;
};

export function WidgetCard({ entry, onRemove }: WidgetCardProps) {
  return (
    <Card
      component="section"
      aria-label={entry.title}
      withBorder
      padding="xs"
      className={styles.card}
      style={{
        gridColumn: `span ${entry.columns ?? 1}`,
        gridRow: `span ${entry.rows ?? 1}`,
      }}
    >
      <div className={styles.header}>
        <Text fw={600} size="sm">
          {entry.title}
        </Text>
        <Button variant="subtle" color="gray" size="compact-xs" onClick={() => onRemove(entry.id)}>
          Remove
        </Button>
      </div>
      <div className={styles.body}>
        <WidgetFrame key={entry.src} src={entry.src} title={entry.title} />
      </div>
    </Card>
  );
}
