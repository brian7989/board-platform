# board-web (demo stand-in for the web client)

Shares a workspace with board-sdk (see `../package.json`) and builds from the SDK's source.

    npm install        # in the top folder
    npm run dev        # http://localhost:5173
    npm run build && npm run preview
    npm run typecheck
    npm test           # needs ../board-widgets installed; first time: npx playwright install chromium

Widgets come from the board-widgets repo: run `npm run dev` there too, in a second terminal.
`public/layout.json` chooses which widget each card loads (board-server must run on :5175).

## How the board gets its data
`src/fleet.ts` creates the page's one `BoardSource` with `createFleet(url)` from the `fleet-graphql` package
(`../fleet-graphql`, the GraphQL adapter for board-server). Every `WidgetFrame` gets it as `source={fleet}`.
To use another backend, write another adapter that returns a `BoardSource` and change one import.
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
