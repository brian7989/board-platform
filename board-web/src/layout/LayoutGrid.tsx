import { WidgetFrame } from "@your-org/board-sdk/board";
import { useFleet } from "../fleet/useFleet";
import { useLayout } from "./useLayout";

export function LayoutGrid() {
  const { entries, remove } = useLayout();
  const { data, actions } = useFleet();
  return (
    <main>
      {entries.map((entry) => (
        <section key={entry.id} aria-label={entry.title} style={entry.wide ? { gridColumn: "span 2" } : undefined}>
          <header>
            <strong>{entry.title}</strong>
            <button onClick={() => remove(entry.id)}>Remove</button>
          </header>
          <WidgetFrame src={entry.src} title={entry.title} data={data} actions={actions} height={entry.height} />
        </section>
      ))}
    </main>
  );
}
