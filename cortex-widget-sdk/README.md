# @brian7989/cortex-widget-sdk

Minimal SDK for building sandboxed iframe widgets against Cortex.

```text
Host (cortex-client)          Widget iframe (cortex-widgets)
  <WidgetFrame data={…} /> ──update(data)──▶ DataContext ──▶ useCortexData()
                           ◀──action()────── actions     ◀── useCortexAction()
```

## Files

- `src/index.ts` — public barrel
- `src/types.ts` — shared domain models (`Locations`, `Robot`, `Job`, `CortexData`, `CortexActions`)
- `src/widget.tsx` — Penpal connection, React Context, `mountWidget`, `useCortexData`, `useCortexAction`

## Example widget

```tsx
import { mountWidget, useCortexAction, useCortexData } from "@brian7989/cortex-widget-sdk";

function RobotsWidget() {
  const robots = useCortexData((d) => d.robots);
  const pause = useCortexAction((a) => a.pauseRobot);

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
