import { useBoardData } from "@your-org/board-sdk/widget";
import { JobList } from "./jobs/JobList";
import { NewJobForm } from "./jobs/NewJobForm";
import { RobotList } from "./robots/RobotList";

export function Widget() {
  const loaded = useBoardData((data) => data.robots) !== undefined;
  if (!loaded) return <p>Loading fleet…</p>;
  return (
    <div className="fleet-panel">
      <section>
        <h2>Jobs</h2>
        <NewJobForm />
        <JobList />
      </section>
      <section>
        <h2>Robots</h2>
        <RobotList />
      </section>
    </div>
  );
}
