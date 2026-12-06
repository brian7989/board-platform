import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { useMemo, useState } from "react";

export function NewJobForm() {
  const requestors = useBoardData((data) => data.requestors);
  const waypoints = useBoardData((data) => data.floor.waypoints);
  const create = useBoardAction(actions.jobs.create);
  const stations = useMemo(
    () => Object.values(waypoints ?? {}).filter((w) => w.kind === "station"),
    [waypoints],
  );
  const requestorList = useMemo(() => Object.values(requestors ?? {}), [requestors]);

  const [requestorId, setRequestorId] = useState<string>();
  const [from, setFrom] = useState<string>();
  const [to, setTo] = useState<string>();

  // Until the user chooses, default to the first requestor and the first two stations.
  const chosenRequestor = requestorId ?? requestorList[0]?.id ?? "";
  const chosenFrom = from ?? stations[0]?.id ?? "";
  const chosenTo = to ?? stations[1]?.id ?? "";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        create.run({ requestorId: chosenRequestor, from: chosenFrom, to: chosenTo });
      }}
    >
      <label>
        Requestor{" "}
        <select value={chosenRequestor} onChange={(e) => setRequestorId(e.target.value)}>
          {requestorList.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>{" "}
      <label>
        From{" "}
        <select value={chosenFrom} onChange={(e) => setFrom(e.target.value)}>
          {stations.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </label>{" "}
      <label>
        To{" "}
        <select value={chosenTo} onChange={(e) => setTo(e.target.value)}>
          {stations.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </label>{" "}
      <button type="submit" disabled={create.pending}>Create job</button>
      {create.error && <p role="alert">{create.error}</p>}
    </form>
  );
}
