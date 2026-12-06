import { Badge, Button, Table, Text } from "@mantine/core";
import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { jobStatusColors } from "./jobColors";
import { isActive, jobStatusLabels } from "./jobLabels";

export function JobRow({ jobId }: { jobId: string }) {
  const job = useBoardData((data) => data.jobs[jobId]);
  const requestor = useBoardData((data) => data.requestors[job?.requestorId ?? ""]);
  const robot = useBoardData((data) => data.robots[job?.robotId ?? ""]);
  const cancel = useBoardAction(actions.jobs.cancel);
  if (!job) return null;

  return (
    <Table.Tr role="listitem" aria-label={`Job ${job.id}`}>
      <Table.Td>
        <Badge size="sm" variant="light" color={jobStatusColors[job.status]}>
          {jobStatusLabels[job.status]}
        </Badge>
      </Table.Td>
      <Table.Td>{requestor?.name ?? "unknown"}</Table.Td>
      <Table.Td>{robot?.name ?? "–"}</Table.Td>
      <Table.Td>
        {isActive(job.status) && (
          <Button size="compact-xs" variant="default" disabled={cancel.pending} onClick={() => cancel.run(jobId)}>
            Cancel
          </Button>
        )}
        {cancel.error && <Text role="alert" size="xs" c="red">{cancel.error}</Text>}
      </Table.Td>
    </Table.Tr>
  );
}
