import { ScrollArea, Table } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { RobotRow } from "./RobotRow";

export function RobotList() {
  const robots = useBoardData((data) => data.robots);
  const ids = useMemo(() => Object.keys(robots ?? {}), [robots]);
  return (
    <ScrollArea flex={1} mih={0}>
      <Table fz="xs" verticalSpacing={4} stickyHeader>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>Status</Table.Th>
            <Table.Th>Battery</Table.Th>
            <Table.Th>Job</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody role="list" aria-label="Robots">
          {ids.map((id) => <RobotRow key={id} robotId={id} />)}
        </Table.Tbody>
      </Table>
    </ScrollArea>
  );
}
