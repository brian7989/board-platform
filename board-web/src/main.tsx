import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BoardError, type Actions, type BoardData } from "@your-org/board-sdk/contract";
import { WidgetTile } from "@your-org/board-sdk/tile";
import { readItems } from "./adapter";

type Tile = { id: string; title: string; src: string };

function Board() {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());

  // Loaded at run time: changing which widget a tile uses needs no board rebuild.
  useEffect(() => {
    fetch("/tiles.json").then((r) => r.json()).then(setTiles);
  }, []);

  const data: BoardData = useMemo(
    () => ({ items: readItems().map((i) => ({ ...i, completed: i.completed || done.has(i.id) })) }),
    [done],
  );

  const actions: Actions = {
    items: {
      async complete(id) {
        // In a real app the backend checks this, and permissions too.
        if (!data.items.some((i) => i.id === id)) throw new BoardError("NOT_FOUND", "No such item.");
        setDone((old) => new Set(old).add(id));
      },
    },
  };

  return (
    <>
      <h1>Board</h1>
      <main>
        {tiles.map((tile) => (
          <section key={tile.id} aria-label={tile.title}>
            <header>
              <strong>{tile.title}</strong>
              <button onClick={() => setTiles((all) => all.filter((t) => t.id !== tile.id))}>Remove</button>
            </header>
            <WidgetTile src={tile.src} title={tile.title} data={data} actions={actions} />
          </section>
        ))}
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><Board /></StrictMode>);
