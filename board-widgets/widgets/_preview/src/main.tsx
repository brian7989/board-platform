// Author preview: your widget in a real sandboxed frame, fed by a board-server fleet.
import { StrictMode, useEffect, useState, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { WidgetFrame } from "@your-org/board-sdk/board";
import { connectFleet, type Fleet } from "@your-org/board-sdk/fleet";

const states = ["live", "loading"] as const;
type State = (typeof states)[number];
const speeds = [0, 1, 4] as const;

// /_preview/index.html?widget=<folder name>
const requested = new URLSearchParams(location.search).get("widget") ?? "fleet-panel";
const name = /^[a-z0-9-]+$/.test(requested) ? requested : "fleet-panel";
const src = `../${name}/index.html`;

function FleetFrame({ fleet, state }: { fleet: Fleet; state: State }) {
  const data = useSyncExternalStore(fleet.subscribe, fleet.getSnapshot);
  return (
    <WidgetFrame
      key={state} // remount, so the widget starts again from an empty snapshot
      src={src}
      title="Preview"
      data={state === "loading" ? undefined : data}
      actions={fleet.actions}
      height={480}
    />
  );
}

// One connection per speed; the server gives each seeded connection its own fleet.
function ConnectedFrame({ speed, state }: { speed: number; state: State }) {
  const [fleet, setFleet] = useState<Fleet>();
  useEffect(() => {
    const connection = connectFleet(`ws://localhost:5175/?seed=1&speed=${speed}`);
    setFleet(connection);
    return () => connection.close();
  }, [speed]);
  return fleet ? <FleetFrame key={speed} fleet={fleet} state={state} /> : null;
}

function Preview() {
  const [state, setState] = useState<State>("live");
  const [speed, setSpeed] = useState<number>(1);
  return (
    <>
      <label>
        State{" "}
        <select value={state} onChange={(e) => setState(e.target.value as State)}>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>{" "}
      <label>
        Speed{" "}
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
          {speeds.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <div style={{ border: "1px solid #999", marginTop: 12 }}>
        <ConnectedFrame key={speed} speed={speed} state={state} />
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Preview /></StrictMode>);
