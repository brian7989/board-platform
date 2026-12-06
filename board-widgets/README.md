# board-widgets

    npm install
    npm run dev                  # http://localhost:5174/_preview/index.html?widget=todo
    npm run build                # all widgets into dist/<name>
    npm run build -- todo        # just one
    npm run preview              # serve the builds on :5174
    npm run typecheck
    npm test                     # first time: npx playwright install chromium

Each folder in `widgets/` is one widget with its own dependencies and SDK version.
Edit `widgets/todo/src/Widget.tsx`. To add a widget, copy the folder, rename it in its
`package.json`, and run `npm install`.

`_preview` is the author preview. `hostile` is a test fixture.
`vendor/` holds the SDK until it is published.
