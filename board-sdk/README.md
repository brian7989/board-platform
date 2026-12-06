# board-sdk

- `/contract`: shared types and `BoardError` (no runtime dependencies)
- `/widget`: `mountWidget`, `useBoardData`, `useBoardAction`, `actions` (for widgets; no zod)
- `/board`: `<WidgetFrame>`, the sandboxed iframe for the board and the widget preview
- `/fleet`: `connectFleet(url)`, the board's WebSocket link to board-server
- `/schemas`: zod argument schemas for every action (board side and board-server)

To add an action: add it to `Actions` in `contract/index.ts` and its schema in
`domains/<domain>/schemas.ts`, then one line each in `domains/<domain>/widget.ts`, `board.ts` and
`fleet.ts`. The type check fails until all exist.

    npm install
    npm run typecheck
    npm run build

## Before the first publish
Replace `@your-org` with your scope and set the registry (npm or GitHub Packages). Then `npm publish`.

## Until it is published
board-web shares a workspace with this package and builds from `src` (the `source` export
condition), so it needs nothing. For board-widgets: bump `version`, `npm pack`, copy the .tgz
into its `vendor/`, and point the widgets' `package.json` entries at it.

Published widgets keep their old SDK. Only add to the contract.
