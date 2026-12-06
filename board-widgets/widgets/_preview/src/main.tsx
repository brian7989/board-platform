// Author preview: your widget in a real sandboxed tile, with sample data.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import type { BoardData } from "@your-org/board-sdk/contract";
import { WidgetTile } from "@your-org/board-sdk/tile";

const sample: BoardData = {
  items: [
    { id: "1", title: "Invite team", completed: false, description: "Send the invitations" },
    { id: "2", title: "Write docs", completed: false },
    { id: "3", title: "Plan launch", completed: false, description: "Pick a date" },
  ],
};
const scenarios = ["normal", "loading", "empty"] as const;
type Scenario = (typeof scenarios)[number];

// /_preview/index.html?widget=<folder name>
const name = new URLSearchParams(location.search).get("widget") ?? "todo";
const src = `../${/^[a-z0-9-]+$/.test(name) ? name : "todo"}/index.html`;

function Sample({ scenario }: { scenario: Scenario }) {
  const [data, setData] = useState<BoardData | undefined>(
    scenario === "loading" ? undefined : scenario === "empty" ? { items: [] } : sample,
  );
  const actions = {
    items: {
      async complete(id: string) {
        setData((old) => old && { items: old.items.map((i) => (i.id === id ? { ...i, completed: true } : i)) });
      },
    },
  };
  return <WidgetTile src={src} title="Preview" data={data} actions={actions} />;
}

function Preview() {
  const [scenario, setScenario] = useState<Scenario>("normal");
  return (
    <>
      <label>
        State{" "}
        <select value={scenario} onChange={(e) => setScenario(e.target.value as Scenario)}>
          {scenarios.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <div style={{ width: 360, border: "1px solid #999", marginTop: 12 }}>
        <Sample key={scenario} scenario={scenario} />
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Preview /></StrictMode>);
