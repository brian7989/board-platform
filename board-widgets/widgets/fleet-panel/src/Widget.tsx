import { useBoardData } from "@your-org/board-sdk/widget";
import { JobList } from "./jobs/JobList";
import { NewJobForm } from "./jobs/NewJobForm";
import { RobotList } from "./robots/RobotList";

export function Widget() {
  const loaded = useBoardData((data) => data.robots) !== undefined;
  if (!loaded) return <p>Loading fleet…</p>;
  return (
    <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
      <section style={{ flex: 1 }}>
        <h2>Jobs</h2>
        <NewJobForm />
        <JobList />
      </section>
      <section style={{ flex: 1 }}>
        <h2>Robots</h2>
        <RobotList />
      </section>
    </div>
  );
}
