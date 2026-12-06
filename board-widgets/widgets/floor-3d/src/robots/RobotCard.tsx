import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { formatPercent } from "../lib/formatPercent";
import { robotStatusLabels } from "./robotLabels";
import { useSelection } from "./selection";

export function RobotCard() {
  const robots = useBoardData((data) => data.robots);
  const selectedId = useSelection((state) => state.selectedRobotId);
  const select = useSelection((state) => state.select);
  const pause = useBoardAction(actions.robots.pause);
  const resume = useBoardAction(actions.robots.resume);

  const list = useMemo(() => Object.values(robots ?? {}), [robots]);
  const robot = (selectedId !== undefined ? robots?.[selectedId] : undefined) ?? list[0];
  if (!robot) return null;

  const paused = robot.status === "paused";
  const toggle = paused ? resume : pause;
  const error = pause.error ?? resume.error;

  return (
    <section className="robot-card">
      <label>
        Robot{" "}
        <select value={robot.id} onChange={(event) => select(event.target.value)}>
          {list.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <div>Status: {robotStatusLabels[robot.status]}</div>
      <div>Battery: {formatPercent(robot.battery)}</div>
      <div>Job: {robot.jobId ?? "none"}</div>
      <button type="button" disabled={toggle.pending} onClick={() => toggle.run(robot.id)}>
        {paused ? "Resume" : "Pause"}
      </button>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
