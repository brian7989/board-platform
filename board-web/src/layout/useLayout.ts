import { useEffect, useState } from "react";
import type { LayoutEntry } from "./types";

/** Loaded at run time: changing which widget a card uses needs no board rebuild. */
export function useLayout() {
  const [entries, setEntries] = useState<LayoutEntry[]>([]);
  useEffect(() => {
    let active = true;
    fetch("/layout.json")
      .then((r) => r.json())
      .then((json: LayoutEntry[]) => active && setEntries(json));
    return () => {
      active = false;
    };
  }, []);
  const remove = (id: string) => setEntries((all) => all.filter((e) => e.id !== id));
  return { entries, remove };
}
