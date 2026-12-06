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

`_preview` is the author preview; it needs board-server running on :5175
(`npm start` in `../board-server`). `_hostile` is a test fixture.
`vendor/` holds the SDK until it is published.
