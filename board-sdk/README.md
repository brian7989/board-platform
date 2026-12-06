# board-sdk

- `/react`: widget hooks and `mountWidget`
- `/tile`: `<WidgetTile>` for the board and the widget preview
- `/contract`: shared types and `BoardError`

To add an action: add it to `Actions` in `contract.ts` and its argument schema in `host.ts`.
The type check fails until both exist. Widgets call it with `useBoardAction`.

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
