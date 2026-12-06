# cortex-client (demo stand-in for the web client)

Shares a workspace with `cortex-widget-sdk` and `cortex-server` (see `../package.json`).

    npm install            # in the repo root
    npm run dev            # starts cortex-server (:5175) and cortex-client (:5173) together
    npm run check          # Biome lint + format check across the workspace
    npm run typecheck      # TypeScript check across all workspaces
    npm run test:unit      # Vitest across sdk, server, and client
    npm run test:e2e       # Playwright end-to-end tests (needs ../cortex-widgets installed)

Widgets come from `cortex-widgets`: run `npm run dev` there too if developing widgets live.

## Directory structure

- `src/main.tsx`: Mounts the app with `QueryClientProvider` and `MantineProvider`
- `src/App.tsx`: Header, 2×4 widget grid, and default widget layout
- `src/trpc.ts`: `QueryClient`, `@trpc/client` `httpBatchLink`, and TanStack Query tRPC proxy
- `src/hooks/useWidgetBridge.ts`: Penpal iframe bridge, fleet polling, and tRPC host actions
- `src/components/`: `WidgetCard.tsx` (card chrome) and `WidgetFrame.tsx` (sandboxed iframe)

The server address comes from `VITE_CORTEX_URL` (default `http://localhost:5175/trpc`).
