import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import type { RobotStatus } from "@your-org/board-sdk/widget";
import { useMemo } from "react";
import { useSelection } from "./selection";

const statusLabels: Record<RobotStatus, string> = {
  idle: "Idle",
  moving: "Moving",
  charging: "Charging",
  paused: "Paused",
};

const cardStyle = {
  position: "absolute",
  top: 8,
  left: 8,
  padding: 8,
  background: "rgba(255, 255, 255, 0.92)",
  border: "1px solid #d1d5db",
  borderRadius: 6,
  fontSize: 13,
  display: "grid",
  gap: 4,
  minWidth: 160,
} as const;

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
    <section style={cardStyle}>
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
      <div>Status: {statusLabels[robot.status]}</div>
      <div>Battery: {Math.round(robot.battery * 100)}%</div>
      <div>Job: {robot.jobId ?? "none"}</div>
      <button type="button" disabled={toggle.pending} onClick={() => toggle.run(robot.id)}>
        {paused ? "Resume" : "Pause"}
      </button>
      {error && <p role="alert" style={{ margin: 0, color: "#b91c1c" }}>{error}</p>}
    </section>
  );
}
