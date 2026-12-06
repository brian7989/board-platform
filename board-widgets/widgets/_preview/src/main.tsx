// Author preview: your widget in a real sandboxed frame, fed by sample data (see sampleData.ts).
import "./styles.css";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { WidgetFrame, type BoardSource } from "@your-org/board-sdk/board";
import { createPreviewStore } from "./previewActions";

const states = ["live", "loading"] as const;
type State = (typeof states)[number];

// /_preview/index.html?widget=<folder name>
const requested = new URLSearchParams(location.search).get("widget") ?? "robots-table";
const name = /^[a-z0-9-]+$/.test(requested) ? requested : "robots-table";
const src = `../${name}/index.html`;

const store = createPreviewStore();
// "loading" is a source that never has data.
const sources: Record<State, BoardSource> = {
  live: store,
  loading: { getSnapshot: () => undefined, subscribe: () => () => {}, actions: store.actions },
};

function Preview() {
  const [state, setState] = useState<State>("live");
  return (
    <>
      <label>
        State{" "}
        <select value={state} onChange={(e) => setState(e.target.value as State)}>
          {states.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <div className="preview-frame">
        <WidgetFrame
          key={state} // remount, so the widget starts again from an empty snapshot
          src={src}
          title="Preview"
          source={sources[state]}
          height={480}
        />
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Preview /></StrictMode>);
