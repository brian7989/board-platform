import { Title } from "@mantine/core";
import { useState } from "react";
import styles from "@/App.module.css";
import { WidgetCard } from "@/components/WidgetCard";

export function App() {
  const [entries, setEntries] = useState(() => [...(window.__OVERMIND_LAYOUT__ ?? DEFAULT_LAYOUT)]);

  function remove(id: string) {
    setEntries((all) => all.filter((entry) => entry.id !== id));
  }

  return (
    <div className={styles.shell}>
      <header>
        <Title order={1} size="h4">
          Overmind
        </Title>
      </header>

      <main className={styles.grid}>
        {entries.map((entry) => (
          <WidgetCard key={entry.id} entry={entry} onRemove={remove} />
        ))}
      </main>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Default widget layout
// -----------------------------------------------------------------------------

export type LayoutEntry = {
  id: string;
  title: string;
  src: string;
  columns?: number;
  rows?: number;
};

declare global {
  interface Window {
    __OVERMIND_LAYOUT__?: LayoutEntry[];
  }
}

const WIDGETS = import.meta.env.VITE_WIDGETS_URL ?? "http://localhost:5174";

const DEFAULT_LAYOUT: readonly LayoutEntry[] = [
  { id: "stats", title: "Fleet stats", src: `${WIDGETS}/fleet-stats/index.html`, columns: 2 },
  { id: "robots", title: "Robots", src: `${WIDGETS}/robots-table/index.html`, rows: 3 },
  { id: "jobs", title: "Jobs", src: `${WIDGETS}/jobs-table/index.html`, rows: 3 },
];
