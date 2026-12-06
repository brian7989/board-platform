// Edit me. This is the part a widget author owns.
import { useBoardAction, useBoardData } from "@your-org/board-sdk/react";

export default function Widget() {
  const data = useBoardData();
  const complete = useBoardAction((actions, id: string) => actions.items.complete(id));

  if (!data) return <p>Loading items…</p>;
  const open = data.items.filter((item) => !item.completed);

  return (
    <>
      <h3>{open.length} of {data.items.length} items left</h3>
      {open.length === 0 && <p>No incomplete items.</p>}
      <ul>
        {open.map((item) => (
          <li key={item.id}>
            <button disabled={complete.pending} onClick={() => complete.run(item.id)}>
              Complete {item.title}
            </button>
            {item.description && <small> {item.description}</small>}
          </li>
        ))}
      </ul>
      {complete.error && <p role="alert">{complete.error}</p>}
    </>
  );
}
