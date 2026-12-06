import { actions, useBoardAction, useBoardData } from "@your-org/board-sdk/widget";
import { formatPercent } from "../lib/formatPercent";
import { robotStatusLabels } from "./robotLabels";

export function RobotRow({ robotId }: { robotId: string }) {
  const robot = useBoardData((data) => data.robots[robotId]);
  const pause = useBoardAction(actions.robots.pause);
  const resume = useBoardAction(actions.robots.resume);
  if (!robot) return null;

  const paused = robot.status === "paused";
  const toggle = paused ? resume : pause;
  return (
    <li aria-label={`Robot ${robot.name}`}>
      <strong>{robot.name}</strong> {robotStatusLabels[robot.status]}, battery {formatPercent(robot.battery)}
      {robot.jobId && <>, job {robot.jobId}</>}{" "}
      <button disabled={toggle.pending} onClick={() => toggle.run(robotId)}>
        {paused ? "Resume" : "Pause"}
      </button>
      {toggle.error && <p role="alert">{toggle.error}</p>}
    </li>
  );
}
