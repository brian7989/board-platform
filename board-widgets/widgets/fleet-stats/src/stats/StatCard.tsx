import { Card, Group, RingProgress, Stack, Text } from "@mantine/core";
import type { ReactNode } from "react";

type Props = {
  title: string;
  value: ReactNode;
  subtext?: ReactNode;
  /** When set, a ring is shown beside the value. Fraction 0–1. */
  ring?: { fraction: number; color: string };
};

export function StatCard({ title, value, subtext, ring }: Props) {
  return (
    <Card withBorder padding="sm" aria-label={title} h="100%">
      <Group justify="space-between" wrap="nowrap" h="100%">
        <Stack gap={2}>
          <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{title}</Text>
          <Text fz={28} fw={700} lh={1.1}>{value}</Text>
          {subtext && <Text size="xs" c="dimmed">{subtext}</Text>}
        </Stack>
        {ring && (
          <RingProgress
            size={72}
            thickness={8}
            roundCaps
            sections={[{ value: ring.fraction * 100, color: ring.color }]}
          />
        )}
      </Group>
    </Card>
  );
}
