# board-widgets

    npm install
    npm run dev                  # http://localhost:5174/_preview/index.html?widget=robots-table
    npm run build                # all widgets into dist/<name>
    npm run build -- robots-table        # just one
    npm run preview              # serve the builds on :5174
    npm run typecheck
    npm test                     # first time: npx playwright install chromium

Each folder in `widgets/` is one widget with its own dependencies and SDK version.
Edit `widgets/robots-table/src/Widget.tsx`. To add a widget, copy the folder, rename it in its
`package.json`, and run `npm install`.

`_hostile` is a test fixture.
`vendor/` holds the SDK until it is published.

## Previewing a widget
`npm run dev`, then open `http://localhost:5174/_preview/index.html?widget=<folder name>`. The preview
needs no server: it feeds your widget the sample data in `widgets/_preview/src/sampleData.ts`
(edit it to try other data) and runs actions in memory, so Pause, Create job and the rest work
until you reload. Use the State menu to see the loading state.
