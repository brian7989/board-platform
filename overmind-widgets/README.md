# overmind-widgets

Example sandboxed widgets built independently against `@overmind/widget-sdk`.

    npm install
    npm run dev                      # serves widgets on :5174
    npm run build                    # builds all widgets into dist/<name>
    npm run build -- robots-table    # builds one widget
    npm run preview                  # serves built widgets on :5174
    npm run typecheck

## Example widgets

- `widgets/fleet-stats/`: read-only summary using `useOvermindData`
- `widgets/robots-table/`: robot list + Pause/Resume via `useOvermindAction`
- `widgets/jobs-table/`: create/cancel jobs + server error alerts via `useOvermindAction`
- `widgets/_hostile/`: security test fixture verifying iframe sandbox containment

Each widget is self-contained (`main.tsx` + `Widget.tsx`). `vendor/` holds the packed SDK tarball.
