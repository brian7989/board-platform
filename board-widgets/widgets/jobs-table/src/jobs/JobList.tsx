import { ScrollArea, Table } from "@mantine/core";
import { useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { JobRow } from "./JobRow";

export function JobList() {
  const jobs = useBoardData((data) => data.jobs);
  const newestFirst = useMemo(
    () => Object.values(jobs ?? {}).sort((a, b) => b.createdAt - a.createdAt).map((job) => job.id),
    [jobs],
  );
  return (
    <ScrollArea flex={1} mih={0}>
      <Table fz="xs" verticalSpacing={4} stickyHeader>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Status</Table.Th>
            <Table.Th>Requestor</Table.Th>
            <Table.Th>Robot</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody role="list" aria-label="Jobs">
          {newestFirst.map((id) => <JobRow key={id} jobId={id} />)}
        </Table.Tbody>
      </Table>
    </ScrollArea>
  );
}
