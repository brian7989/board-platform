import { Alert, Button, Group, NativeSelect } from "@mantine/core";
import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { useMemo, useState } from "react";

export function NewJobForm() {
  const requestors = useBoardData((data) => data.requestors);
  const waypoints = useBoardData((data) => data.floor.waypoints);
  const create = useBoardAction(actions.jobs.create);
  const stations = useMemo(
    () =>
      Object.values(waypoints ?? {})
        .filter((w) => w.kind === "station")
        .map((w) => ({ value: w.id, label: w.name })),
    [waypoints],
  );
  const requestorList = useMemo(
    () => Object.values(requestors ?? {}).map((r) => ({ value: r.id, label: r.name })),
    [requestors],
  );

  const [requestorId, setRequestorId] = useState<string>();
  const [from, setFrom] = useState<string>();
  const [to, setTo] = useState<string>();

  // Until the user chooses, default to the first requestor and the first two stations.
  const chosenRequestor = requestorId ?? requestorList[0]?.value ?? "";
  const chosenFrom = from ?? stations[0]?.value ?? "";
  const chosenTo = to ?? stations[1]?.value ?? "";

  return (
    // Not a <form>: widget frames are sandboxed without allow-forms, so submitting is blocked.
    <Group gap="xs" role="group" aria-label="New job" align="flex-end" wrap="wrap">
      <NativeSelect
        size="xs"
        label="Requestor"
        aria-label="Requestor"
        data={requestorList}
        value={chosenRequestor}
        onChange={(e) => setRequestorId(e.currentTarget.value)}
      />
      <NativeSelect
        size="xs"
        label="From"
        aria-label="From"
        data={stations}
        value={chosenFrom}
        onChange={(e) => setFrom(e.currentTarget.value)}
      />
      <NativeSelect
        size="xs"
        label="To"
        aria-label="To"
        data={stations}
        value={chosenTo}
        onChange={(e) => setTo(e.currentTarget.value)}
      />
      <Button
        size="xs"
        type="button"
        loading={create.pending}
        onClick={() => create.run({ requestorId: chosenRequestor, from: chosenFrom, to: chosenTo })}
      >
        Create job
      </Button>
      {create.error && (
        <Alert color="red" p="xs" w="100%">{create.error}</Alert>
      )}
    </Group>
  );
}
