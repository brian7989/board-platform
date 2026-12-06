# board-web (demo stand-in for the web client)

Shares a workspace with board-sdk (see `../package.json`) and builds from the SDK's source.

    npm install        # in the top folder
    npm run dev        # http://localhost:5173
    npm run build && npm run preview
    npm run typecheck
    npm run test:unit  # Vitest, src/**/*.test.ts
    npm test           # needs ../board-widgets installed; first time: npx playwright install chromium

Widgets come from the board-widgets repo: run `npm run dev` there too, in a second terminal.
`public/layout.json` chooses which widget each card loads (board-server must run on :5175).

## How the board gets its data
The board only knows the `Fleet` interface (`src/fleet/types.ts`): `getSnapshot()`, `subscribe(listener)`
and `actions`. `useFleet.ts` creates one `Fleet` through `createFleet()`.

`createFleet.ts` is the GraphQL adapter for board-server (schema: `../board-server/src/schema.graphql`):
- `documents.ts`: the queries, subscription and mutations, written as tagged `graphql(...)` documents.
- `client.ts`: a small typed wrapper over `graphql-ws` (`run`, `listen`, reconnects forever).
- `toBoardData.ts`: copies GraphQL results into the board's types (`BoardData`, `BoardPatch`).
- `actions.ts` and `toBoardError.ts`: widget actions as mutations, failures as `BoardError`.
- `createFleet.ts`: starts the subscription, then loads a snapshot, then applies each change.
  It reloads the snapshot after every reconnect.

`src/fleet/gql/` is generated and committed. After editing `documents.ts` or the schema, run:

    npm run codegen

A real backend replaces `createFleet.ts` (and the files it uses): return a `Fleet` and nothing else changes.
The server address comes from `VITE_FLEET_URL` (default `ws://localhost:5175/graphql`).

## Demo
1. Complete an item. The tile updates.
2. Remove the tile.

## Known limits (prototype)
- Permissions are not checked here. The backend must enforce them.
- A widget can navigate its own frame to another page, which would then be given the data and actions.
- "Method not found" errors from Penpal include a stack trace of its bundled code.
- No protection against a widget that freezes the browser or sends data elsewhere.
- A widget that takes over 5 seconds to connect is marked unavailable.
