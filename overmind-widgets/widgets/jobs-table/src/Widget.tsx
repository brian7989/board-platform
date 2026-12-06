import {
  Alert,
  Badge,
  Button,
  Group,
  Loader,
  NativeSelect,
  Stack,
  Table,
  Text,
} from "@mantine/core";
import { type JobStatus, useOvermindAction, useOvermindData } from "@overmind/widget-sdk";
import { useState } from "react";

const STATUS_META: Record<JobStatus, { label: string; color: string }> = {
  queued: { label: "Queued", color: "gray" },
  assigned: { label: "Assigned", color: "blue" },
  pickingUp: { label: "Picking up", color: "indigo" },
  delivering: { label: "Delivering", color: "violet" },
  done: { label: "Done", color: "teal" },
  cancelled: { label: "Cancelled", color: "red" },
};

const ACTIVE_STATUSES = new Set<JobStatus>(["queued", "assigned", "pickingUp", "delivering"]);

export function Widget() {
  const jobs = useOvermindData((data) => data.jobs);
  const robots = useOvermindData((data) => data.robots);
  const requestors = useOvermindData((data) => data.requestors);
  const waypoints = useOvermindData((data) => data.locations.waypoints);

  const create = useOvermindAction((a) => a.createJob);
  const cancel = useOvermindAction((a) => a.cancelJob);

  const [requestorId, setRequestorId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  if (!jobs || !robots || !requestors || !waypoints) {
    return (
      <Group h="100%" justify="center" gap="xs">
        <Loader size="sm" />
        <Text size="sm" c="dimmed">
          Loading jobs…
        </Text>
      </Group>
    );
  }

  const stations = Object.values(waypoints).filter((wp) => wp.kind === "station");
  const requestorList = Object.values(requestors);
  const selectedRequestor = requestorId || requestorList[0]?.id || "";
  const selectedFrom = from || stations[0]?.id || "";
  const selectedTo = to || stations[1]?.id || stations[0]?.id || "";
  const error = create.error ?? cancel.error;

  return (
    <Stack gap="xs" h="100%" p="xs">
      <Group align="end" gap="xs" role="group" aria-label="New job">
        <NativeSelect
          size="xs"
          label="Requestor"
          value={selectedRequestor}
          onChange={(event) => setRequestorId(event.currentTarget.value)}
          data={requestorList.map((r) => ({ value: r.id, label: r.name }))}
        />
        <NativeSelect
          size="xs"
          label="From"
          value={selectedFrom}
          onChange={(event) => setFrom(event.currentTarget.value)}
          data={stations.map((s) => ({ value: s.id, label: s.name }))}
        />
        <NativeSelect
          size="xs"
          label="To"
          value={selectedTo}
          onChange={(event) => setTo(event.currentTarget.value)}
          data={stations.map((s) => ({ value: s.id, label: s.name }))}
        />
        <Button
          size="xs"
          loading={create.pending}
          onClick={() => {
            void create.run({
              requestorId: selectedRequestor,
              from: selectedFrom,
              to: selectedTo,
            });
          }}
        >
          Create job
        </Button>
      </Group>

      {error && (
        <Alert color="red" role="alert" p="xs">
          {error}
        </Alert>
      )}

      <Table verticalSpacing="xs" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Status</Table.Th>
            <Table.Th>Requestor</Table.Th>
            <Table.Th>Robot</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody role="list" aria-label="Jobs">
          {Object.values(jobs).map((job) => {
            const meta = STATUS_META[job.status];
            const robotName = job.robotId ? (robots[job.robotId]?.name ?? job.robotId) : "–";

            return (
              <Table.Tr key={job.id} role="listitem">
                <Table.Td>
                  <Badge color={meta.color} variant="light" size="sm">
                    {meta.label}
                  </Badge>
                </Table.Td>
                <Table.Td>{requestors[job.requestorId]?.name ?? job.requestorId}</Table.Td>
                <Table.Td>{robotName}</Table.Td>
                <Table.Td ta="right">
                  {ACTIVE_STATUSES.has(job.status) && (
                    <Button
                      size="compact-xs"
                      variant="subtle"
                      color="red"
                      loading={cancel.pending}
                      onClick={() => void cancel.run(job.id)}
                    >
                      Cancel
                    </Button>
                  )}
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
