# AMR fleet example: design

Date: 2026-12-05. Status: approved in conversation, awaiting spec review.

## Amendments (decided after approval; these override the sections below)

1. **The mock backend is a server, not in-browser code.** New workspace package `board-server`
   (Node, `ws`, port 5175) holds the simulation with the folder structure section 3 gives for
   `mock/` (`simulation/`, `floor/`, `robots/`, `jobs/`, `lib/`), plus `server/` for transport:
   - Server → client: `{ type: "snapshot", data }` on connect; `{ type: "patch", patch }` with the
     changed slices after each tick; `{ type: "result", callId, value }` or
     `{ type: "error", callId, code, message }` for action calls.
   - Client → server: `{ type: "call", callId, domain, action, args }`. The server validates `args`
     with the shared zod schemas before running the action; refusals use `BoardErrorCode`.
   - A connection to `ws://localhost:5175/?seed=1&demand=off&speed=4` gets its own fleet (tests stay
     isolated). Without `seed`, all connections share one live fleet.
   - Ticks run only while at least one client is connected to that fleet.
2. **`@your-org/board-sdk/mock` is replaced by `@your-org/board-sdk/fleet`**, exporting
   `connectFleet(url): { getSnapshot, subscribe, actions }` (browser WebSocket; actions time out
   after 5 s with `UNAVAILABLE`). board-web's `fleet/createFleet.ts` and the widget `_preview` use it.
3. **Shared argument schemas** move to a new entry `@your-org/board-sdk/schemas` (zod), used by the
   SDK board side and by `board-server`. Widgets never import it, so their bundles carry no zod.
4. **Tick order** is demand → move → battery → dispatch, so a newly assigned job shows as
   `assigned` for one tick before its robot drives off.
5. **Patches before the first snapshot** make the widget request a fresh `getSnapshot()` instead of
   being ignored, so a widget that connected while the board had no data leaves its loading state.
6. **Fixture floor** has 12 waypoints (6 stations, 2 chargers, 4 junctions) on a 4 × 3 grid, 17 edges.
7. **Testing additions:** Playwright starts `board-server` as a web server in both repos; Playwright
   launches Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader` so WebGL works
   headless; the R3F `<Canvas>` gets a `fallback` message. The simulation's unit tests move to
   `board-server` (Vitest).
8. **board-server uses plain Node + `ws`, not NestJS.** It is a stand-in for the real backend, and
   the board depends only on the message protocol.
9. **Domain-first folders in every package.** Domains always live in `src/domains/<domain>/`, next
    to infrastructure folders named for their job, plus `lib/`. This replaces the per-package trees
    below where they differ. board-sdk becomes:
    ```
    src/
      domains/
        floor/   types.ts
        robots/  types.ts  schemas.ts  widget.ts  board.ts  fleet.ts
        jobs/    types.ts  schemas.ts  widget.ts  board.ts  fleet.ts
      contract/  index.ts     entry: domain types + BoardData, Actions, BoardApi, WidgetApi, BoardError
      schemas/   index.ts     entry: { jobs, robots } from domains/*/schemas.ts
      widget/    index.ts  actions.ts  connection/  hooks/  mountWidget.tsx
      board/     index.ts  actions.ts  connection/  WidgetFrame.tsx
      fleet/     index.ts  actions.ts  connection/
    ```
    - Each domain's `widget.ts` / `board.ts` / `fleet.ts` holds that side's one line per action;
      each side's `actions.ts` assembles `{ jobs, robots }` from them and is typed so a missing
      action fails the type check.
    - `BoardError` and `BoardErrorCode` live in `src/contract/errors.ts`.
    - board-server: `src/domains/{floor,robots,jobs}/` (fixtures, logic, rules, tests) next to
      `simulation/`, `server/`, `fleet/`, `lib/`, `main.ts`.
    - Widgets: `src/domains/<domain>/` next to infrastructure such as `scene/`, plus `lib/`.
    - board-web: `src/domains/` is not needed (no domain code); it keeps `app/`, `layout/`, `fleet/`.
    - Adding an action: the contract type and schema, the three side lines in
      `domains/<domain>/` of board-sdk, and the rule in board-server's `domains/<domain>/actions.ts`.
10. **Build process:** no separate written plan. Work is delegated to Sonnet subagents per area
   (simulation, SDK sides, server transport, board-web, each widget), reviewed and tested by the
   main session.
11. **One-page board (2026-12-06).** The board fills the window and never scrolls: a 3 × 5 CSS
    grid, and each `layout.json` entry gives `columns` and `rows` to span instead of `height` and
    `wide`. `WidgetFrame`'s `height` accepts any CSS height (SDK 0.3.1). Widgets fill their frame and
    scroll inside it. `fleet-panel` is split into `jobs-table` and `robots-table`; `fleet-stats`,
    `battery-monitor` and `activity-feed` are added; widgets use Mantine with a shared `theme.ts`.
12. **Contract 1.0 (2026-12-06).** Patches carry only changed items:
    `BoardPatch = { floor?, robots?, poses?, jobs?, requestors? }`, each collection a
    `CollectionPatch = { set?, removed? }`, built and applied with `diffBoardData` / `applyPatch` from
    the contract. Positions moved out of `Robot` into a `poses` collection keyed by robot id; robot
    battery is reported in whole percent. board-server keeps item references stable, keeps at most
    200 finished jobs, and serializes each tick's patch once. From 1.0.0 the contract only grows.
13. **GraphQL (2026-12-06).** board-server is now a GraphQL API (graphql-yoga + graphql-ws,
    schema-first in `board-server/src/schema.graphql`, endpoint `ws://localhost:5175/graphql`, one
    socket per page so each test fleet stays isolated). board-web adapts it to `BoardData`
    (codegen, `src/fleet`). `@your-org/board-sdk/fleet` is removed (SDK 1.0.1); amendment 1's wire
    protocol is superseded. The widget `_preview` uses static sample data.

## Goal

Replace the todo example with an autonomous mobile robot (AMR) fleet manager: a live simulation on
the board, a 3D floor view widget, and a fleet panel widget. The main deliverable is a code structure
that stays clean as domains, actions and widgets are added. Features matter less than structure.

### Success criteria
- Adding an action means: one line in the contract, one in the SDK board side, one in the SDK widget
  side, and the board's implementation. The type check fails until all of them exist.
- Adding a domain means: one contract file and one key in `BoardData`.
- Adding a widget means: copying the widget folder pattern. No board changes beyond `layout.json`.
- No file needs clever generics or Proxies to read. Each file has one purpose.
- All unit and end-to-end tests pass, and typecheck passes in all three packages.

## Principles
1. **The contract is the only shared truth.** Board and widgets agree on `board-sdk/contract`, nothing else.
2. **Data moves in keyed slices.** Each slice travels only when it changes.
3. **Immutable state.** A slice keeps the same reference until something in it changes. That makes
   change detection a reference comparison.
4. **Fleet logic is plain TypeScript.** No React in the simulation. Its steps are pure functions.
5. **Feature folders, not type folders.** A feature is a folder you can add or delete in one place.
6. **Explicit over clever.** One readable line per action, rather than generic mapping or Proxies.

## Folder conventions (every package)

1. **Domain folders, same names everywhere.** Code is grouped by domain (`floor`, `robots`, `jobs`)
   in every layer: contract, SDK actions, mock fleet, widgets. Requestors belong to `jobs`. A new
   domain means a folder or file with that name in each layer that needs it, and nothing else moves.
2. **Infrastructure folders say what they do.** Code that isn't one domain goes in a folder named
   for its job: `connection/`, `hooks/`, `simulation/`, `scene/`, `app/`.
3. **`index.ts` only at package entry points.** `contract/`, `widget/`, `board/` and `mock/` each
   have one, and other packages import only through it. Inside a package, import files directly; no
   barrel files in feature folders.
4. **File names follow their content.** Components `PascalCase.tsx`, hooks `useThing.ts`, everything
   else `camelCase.ts`. One purpose per file; past about 150 lines, split it.
5. **Tests sit next to the code.** `routing.ts` and `routing.test.ts` share a folder.
6. **`lib/` only for helpers with no domain.** Unit conversion and formatting go there; anything
   that mentions robots or jobs goes in that domain's folder.

## Renames (applied everywhere)

| Before | After |
|---|---|
| `WidgetTile`, "tile" | `WidgetFrame` |
| `connectTile` | `connectWidget` |
| `tiles.json` | `layout.json` |
| `board-sdk/react` | `board-sdk/widget` |
| `board-sdk/tile` | `board-sdk/board` |
| `src/client.ts`, `src/react.tsx` | `src/widget/` (`connection/`, `actions/`, `hooks/`, `mountWidget.tsx`) |
| `src/host.ts`, `src/tile.tsx` | `src/board/` (`connection/`, `actions/`, `WidgetFrame.tsx`) |
| `setData(data)` | `update(patch)` |
| `getData()` | `getSnapshot()` |
| `BoardMethods` / `WidgetMethods` | `BoardApi` / `WidgetApi` |
| `useBoardActions` + `useBoardAction` | `useBoardAction` only |
| string error codes | `BoardErrorCode` union |
| `widgets/hostile` | `widgets/_hostile` |
| `widgets/todo` | removed; replaced by `widgets/floor-3d` and `widgets/fleet-panel` |

A leading `_` in `widgets/` marks tooling or fixtures, not a real widget.

## 1. Contract (`board-sdk/src/contract/`)

```
contract/
  index.ts    BoardData, Actions, BoardApi, WidgetApi; re-exports the files below
  floor.ts    Id, Vec2, Waypoint, Edge, Floor
  robots.ts   Robot, RobotStatus, Pose
  jobs.ts     Job, JobStatus, Requestor, NewJob
  errors.ts   BoardError, BoardErrorCode
```

All types are `Readonly`. Positions are meters on the floor plane; heading is radians.

```ts
type Id = string;
type Vec2 = { x: number; y: number };

type Waypoint = { id: Id; name: string; position: Vec2; kind: "station" | "charger" | "junction" };
type Edge = { id: Id; from: Id; to: Id };   // traversable both ways
type Floor = { size: { width: number; depth: number }; waypoints: Record<Id, Waypoint>; edges: Record<Id, Edge> };

type RobotStatus = "idle" | "moving" | "charging" | "paused";
type Pose = { position: Vec2; heading: number };
type Robot = { id: Id; name: string; status: RobotStatus; pose: Pose; battery: number /* 0–1 */; jobId?: Id };

type Requestor = { id: Id; name: string; kind: "station" | "operator" };
type JobStatus = "queued" | "assigned" | "pickingUp" | "delivering" | "done" | "cancelled";
type Job = { id: Id; requestorId: Id; from: Id; to: Id; robotId?: Id; status: JobStatus; createdAt: number };
type NewJob = { requestorId: Id; from: Id; to: Id };

type BoardData = {
  floor: Floor;
  robots: Record<Id, Robot>;
  jobs: Record<Id, Job>;
  requestors: Record<Id, Requestor>;
};

type Actions = {
  jobs: { create(job: NewJob): Promise<Id>; cancel(jobId: Id): Promise<void> };
  robots: { pause(robotId: Id): Promise<void>; resume(robotId: Id): Promise<void> };
};

type BoardApi = Actions & { getSnapshot(): BoardData | undefined };
type WidgetApi = { update(patch: Partial<BoardData>): void };

type BoardErrorCode = "NOT_FOUND" | "INVALID" | "CONFLICT" | "UNAVAILABLE" | "FAILED";
class BoardError extends Error { constructor(public code: BoardErrorCode, message: string) }
```

This breaks the 0.2 contract (the todo `items` domain is removed, `setData` becomes `update`). The SDK
becomes **0.3.0**. Nothing is published, so this is allowed once; afterwards the contract only grows.

## 2. SDK (`board-sdk`)

```
src/
  contract/                 (above)

  widget/                   @your-org/board-sdk/widget: what widget authors import
    index.ts                public exports
    mountWidget.tsx         mountWidget(Widget, { boardOrigins }), error boundary
    connection/
      connectBoard.ts       connects to the parent window; snapshot on connect
      store.ts              the data store; merges patches
      call.ts               call(): timeout and error mapping, shared by every action
      toBoardError.ts       refusals keep their message; Penpal errors become UNAVAILABLE
    actions/
      index.ts              actions: Actions = { jobs, robots }  (internal, not a barrel)
      jobs.ts               one line per jobs action
      robots.ts             one line per robots action
    hooks/
      useBoardData.ts
      useBoardAction.ts

  board/                    @your-org/board-sdk/board: what the board imports
    index.ts                public exports
    WidgetFrame.tsx         sandboxed iframe, pushes changed slices
    connection/
      connectWidget.ts      Penpal connection to one widget frame
      checked.ts            checked(schema, run): validate, run, send safe errors
      changedSlices.ts      pure
      changedSlices.test.ts
    actions/
      index.ts              handlers typed so a missing action fails the type check
      schemas.ts            shared zod schemas: id, newJob
      jobs.ts               one line per jobs action
      robots.ts             one line per robots action

  mock/                     @your-org/board-sdk/mock (section 3)
```

`actions/index.ts` files assemble the domain files into one object; they are not re-export barrels.

Package exports: `./contract`, `./widget`, `./board`, `./mock`, each with the `source` condition
board-web already uses.

### Widget side
- `connectBoard(origins)` connects to the parent window. On every connection it calls `getSnapshot()`
  and stores the result. `update(patch)` merges into the stored data; patches that arrive before the
  first snapshot are ignored.
- Actions are written out, one line each, through a shared `call()` helper that adds the 5 s timeout
  and turns errors into `BoardError`:
  ```ts
  export const actions: Actions = {
    jobs: {
      create: (job) => call((board) => board.jobs.create(job, options)),
      cancel: (id) => call((board) => board.jobs.cancel(id, options)),
    },
    robots: { ... },
  };
  ```
  Because `actions` is typed `Actions`, a missing action fails the type check.
- Error mapping: a refusal from the board keeps its code and message. A `PenpalError` (timeout, lost
  connection) becomes `BoardError("UNAVAILABLE", "The board didn't respond. Try again.")`.
- `useBoardData<T>(select: (data: BoardData) => T): T | undefined`. `undefined` until the snapshot
  arrives. Selectors must return slices or values from the store; derived objects go in `useMemo`.
- `useBoardAction(action)` returns `{ run, pending, error }`. `error` is the `BoardError` message, or
  "Action failed." for anything else.

### Board side
- `checked(schema, run)` parses the widget's arguments with zod, runs the action, and sends back a
  plain `{ code, message }` object on failure (`INVALID` for bad input, the `BoardError` code for a
  refusal, `FAILED` otherwise). Plain objects, so no stack traces leak.
- Methods are written out, one line each, in an object typed so a missing action fails the type check:
  ```ts
  jobs: {
    create: checked(z.tuple([newJob]), (job) => getBoard().actions.jobs.create(job)),
    cancel: checked(z.tuple([id]), (jobId) => getBoard().actions.jobs.cancel(jobId)),
  },
  ```
  `id = z.string().min(1).max(200)`; `newJob = z.strictObject({ requestorId: id, from: id, to: id })`.
- `WidgetFrame({ src, title, data, actions, height })`: sandboxed iframe (`allow-scripts` only).
  On each `data` change it sends `update(changedSlices(prev, data))` when that patch is not empty.
  A widget always starts from `getSnapshot()`, so a new or reloaded widget catches up, and patches
  only carry changes after that. Penpal delivers messages in order, so a patch can't overtake the
  snapshot. Shows "Widget unavailable." after a 5 s connection timeout.

## 3. Mock fleet (`board-sdk/src/mock/`)

A stand-in for a fleet backend, shared by the demo board, the widget preview and the tests. It imports
only the contract: no React, no zod.

```
mock/
  index.ts                  public exports: createMockFleet
  createMockFleet.ts        ticking, subscribers, speed; wires the parts below together

  simulation/               the tick, across all domains
    state.ts                SimState types (internal)
    step.ts                 step(state, dt, rng): demand → dispatch → move → battery
    step.test.ts
    toBoardData.ts          SimState → BoardData, explicit field copies
    toBoardData.test.ts
    random.ts               seeded random-number generator

  floor/
    fixture.ts              the 30 × 20 m floor
    routing.ts              shortestPath(floor, from, to): Id[] | null   (Dijkstra by edge length)
    routing.test.ts

  robots/
    fixture.ts              5 robots
    movement.ts             advance robots along routes; job transitions on arrival
    movement.test.ts
    battery.ts              drain, send to charger, charge
    battery.test.ts
    actions.ts              pause, resume: business rules
    actions.test.ts

  jobs/
    fixture.ts              4 requestors
    demand.ts               stations create jobs now and then
    dispatch.ts             assignJobs(state): nearest idle robot
    dispatch.test.ts
    actions.ts              create, cancel: business rules
    actions.test.ts
```

```ts
createMockFleet(options?: { seed?: number; demand?: boolean; speed?: number }): {
  getSnapshot(): BoardData;
  subscribe(listener: () => void): () => void;   // ticks run only while there is a subscriber
  actions: Actions;
  setSpeed(multiplier: number): void;            // 0 pauses the simulation
}
```

### Fixtures
A 30 × 20 m floor with about 16 waypoints: 6 stations, 2 chargers, the rest junctions, joined in a
grid-like graph. 5 robots starting at different waypoints with 60–100% battery. 4 requestors: 3
stations and 1 operator.

### One tick (every 100 ms of real time, multiplied by speed)
1. **Demand** (if enabled): on average every 4 s, a random station requestor creates a job between
   two different stations.
2. **Dispatch**: each queued job goes to the nearest idle robot (by route length) with at least 30%
   battery. Job → `assigned`; the robot gets a route to `job.from`.
3. **Move**: moving robots advance 1.2 m/s along their route. Heading follows the direction of travel.
   - Leaving its waypoint for `job.from`: job → `pickingUp`, robot → `moving`. (A robot already at
     `job.from` skips straight to the next step.)
   - Reaching `job.from`: job → `delivering`, new route to `job.to`.
   - Reaching `job.to`: job → `done`, robot → `idle`.

Edge length is the distance between its two waypoints.
4. **Battery**: drains 0.5% per meter driven. An idle robot below 20% drives to the nearest charger
   and charges at 5% per second up to 100%, then becomes `idle`.

The state is never mutated. A step returns new objects for what changed, so `floor` and `requestors`
keep their reference, and `jobs` keeps it in a tick where no job changed.

`toBoardData` copies contract fields explicitly. Internal fields (route, progress along an edge)
never reach widgets.

### Business rules (`actions.ts`)

| Action | Result | Refuses with |
|---|---|---|
| `jobs.create` | queued job; returns its id | `NOT_FOUND` unknown requestor or waypoint; `INVALID` same from/to, or no route |
| `jobs.cancel` | job → `cancelled`; its robot finishes its current edge, then idles | `NOT_FOUND`; `CONFLICT` already done or cancelled |
| `robots.pause` | robot stops in place, keeps its job | `NOT_FOUND`; `CONFLICT` already paused |
| `robots.resume` | robot continues its previous activity | `NOT_FOUND`; `CONFLICT` not paused |

## 4. Board (`board-web`)

```
src/
  main.tsx              createRoot(<App/>)
  app/
    App.tsx             page shell: header + layout grid
  layout/
    LayoutGrid.tsx      one <WidgetFrame> per layout entry; wide entries span two columns
    useLayout.ts        loads public/layout.json
    types.ts            LayoutEntry
  fleet/
    useFleet.ts         useSyncExternalStore binding to the fleet
    createFleet.ts      creates the mock fleet from URL params (swap for your backend)
public/
  layout.json           [{ id, title, src, height, wide? }]
```

- URL params, for tests and demos: `seed`, `demand=off`, `speed`.
- A real board swaps `createFleet.ts` for its backend. It must provide the same
  `{ getSnapshot, subscribe, actions }`, with immutable slices.
- `adapter.ts` and the todo fixtures are removed. Their role (internal shapes to contract types, with
  explicit fields) moves to `mock/state.ts`.
- Layout: a CSS grid; `wide: true` spans two columns. The 3D view is 480 px high, the panel 480 px.

## 5. Widgets (`board-widgets`)

Every widget follows this pattern:
```
widgets/<name>/src/
  main.tsx      mountWidget(Widget, { boardOrigins }) only
  Widget.tsx    composition only, no logic
  <domain>/     floor/, robots/, jobs/: components, hooks and helpers for that domain
  <infra>/      folders named for their job, e.g. scene/ for the 3D canvas
  lib/          helpers with no domain, no React
```
Rules: one component per file; each component reads the narrowest slice it needs; the component that
owns a button owns its `useBoardAction`.

### floor-3d
Dependencies: `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`, `zustand` (for
`selection.ts`: a store works on both sides of the 3D canvas, which React context may not reach).
```
src/
  main.tsx
  Widget.tsx              <FloorScene> plus the <RobotCard> overlay
  scene/
    FloorScene.tsx        <Canvas>, camera, lights, orbit controls; places <Floor> and <Robots>
  floor/
    Floor.tsx             puts the floor parts together
    Ground.tsx            floor plane sized from floor.size
    Waypoints.tsx         markers colored by kind
    Edges.tsx             lines between waypoints
    waypointColors.ts     kind → color
  robots/
    Robots.tsx            one <Robot> per robot
    Robot.tsx             body plus heading marker; eases toward its pose every frame; click selects
    RobotCard.tsx         robot picker (<select>), status, battery, job, Pause/Resume
    selection.ts          widget-local zustand store: selectedRobotId
    statusColors.ts       status → color
  lib/
    coords.ts             floor (x, y) → Three.js (x, 0, z)
```
Robots ease toward their latest pose in `useFrame`, so motion is smooth at any update rate.

### fleet-panel
```
src/
  main.tsx
  Widget.tsx              Jobs and Robots side by side
  jobs/
    JobList.tsx           newest first
    JobRow.tsx            status, requestor, robot; Cancel for active jobs
    NewJobForm.tsx        requestor, from, to → jobs.create; shows refusals
    jobLabels.ts          job status → label
  robots/
    RobotList.tsx
    RobotRow.tsx          status, battery, current job; Pause/Resume
    robotLabels.ts        robot status → label
  lib/
    formatPercent.ts      0.42 → "42%"
```

### _preview
Runs `?widget=<name>` in a `WidgetFrame` against `createMockFleet()`. Controls: State (live / loading)
and Speed (0×, 1×, 4×).

### _hostile
Updated to the new names. Tries: reading the parent page and storage, prototype tricks, an unknown
method, `jobs.cancel(42)`, and an unknown job id.

### Not shared on purpose
Small overlaps between widgets (status colors and labels) are copied. Widgets deploy independently; a
shared package would tie their releases together. Extract a versioned `@your-org/fleet-ui` if the
overlap grows.

## 6. Testing

### Unit tests (Vitest, new in board-sdk)
- `routing`: shortest path; `null` when no route exists.
- `dispatch`: nearest idle robot wins; paused and low-battery robots are skipped.
- `simulation`: a job goes queued → assigned → pickingUp → delivering → done within N steps; a
  low-battery idle robot drives to a charger and charges.
- `actions`: every refusal in the business-rules table returns its code.
- `toBoardData`: output has exactly the contract's fields.
- Slice references: after a step, `floor` and `requestors` are unchanged references; `jobs` too when
  no job changed.
- `changedSlices`: returns only slices whose reference changed; everything when `prev` is undefined.

Tests use `createMockFleet({ seed: 1, demand: false })` or call the pure functions directly, so runs
are repeatable.

### End-to-end, board-web (Playwright, `?seed=1&demand=off`)
- Both widgets load; the panel lists 5 robots.
- Create a job in the panel; it appears and reaches done (with `speed` raised).
- Creating a job with the same from and to shows the `INVALID` refusal in the widget.
- Pausing a robot from the 3D widget's card shows it as paused in the panel.
- Isolation: `_hostile` is contained (`jobs.cancel(42)` → `INVALID`, unknown id → `NOT_FOUND`); a
  widget that never connects shows as unavailable.

### End-to-end, board-widgets
- `_preview` shows each widget with live mock data, and the loading state.

### Not automated
Rendering quality and frame rate: checked by hand.

## Out of scope
- Cross-widget selection (needs a `selection` slice and a `ui.select` action; can be added later).
- A shared fleet UI package.
- A real backend, authentication, permissions.
- Auto-sizing widget frames.
- Performance benchmarks.

## Build order
1. SDK: contract, renames, readable board and widget connections, `changedSlices`. Bump to 0.3.0.
2. Mock fleet and its unit tests.
3. board-web: `App`, `useLayout`, `useFleet`, `layout.json`.
4. Widgets: fleet-panel, floor-3d, `_preview`, `_hostile`. Pack the SDK into board-widgets.
5. End-to-end tests in both repos; typecheck everything.

Well-specified independent pieces (the mock's pure modules with their tests, fleet-panel, the
end-to-end test updates) can go to Sonnet subagents. Contract, SDK and floor-3d structure stay with
the main session. Every delegated diff gets reviewed, typechecked and tested.
