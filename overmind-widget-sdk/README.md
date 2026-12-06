# @overmind/widget-sdk

Minimal SDK for building sandboxed iframe widgets against Overmind.

```text
Host (overmind-client)          Widget iframe (overmind-widgets)
  <WidgetFrame data={…} /> ──update(data)──▶ DataContext ──▶ useOvermindData()
                           ◀──action()────── actions     ◀── useOvermindAction()
```

## Files

- `src/index.ts` — public barrel
- `src/types.ts` — shared domain models (`Locations`, `Robot`, `Job`, `OvermindData`, `OvermindActions`)
- `src/widget.tsx` — Penpal connection, React Context, `mountWidget`, `useOvermindData`, `useOvermindAction`

## Example widget

```tsx
import { mountWidget, useOvermindAction, useOvermindData } from "@overmind/widget-sdk";

function RobotsWidget() {
  const robots = useOvermindData((d) => d.robots);
  const pause = useOvermindAction((a) => a.pauseRobot);

  if (!robots) return <p>Loading…</p>;

  return (
    <ul>
      {Object.values(robots).map((robot) => (
        <li key={robot.id}>
          {robot.name} ({robot.status})
          <button disabled={pause.pending} onClick={() => void pause.run(robot.id)}>
            Pause
          </button>
        </li>
      ))}
    </ul>
  );
}

mountWidget(RobotsWidget, { hostOrigins: ["http://localhost:5173"] });
```
