import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink, localLink, routerType } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { createBrowserBackend } from "cortex-server/browser";
import type { AppRouter } from "cortex-server/trpc";

const TRPC_URL = import.meta.env.VITE_CORTEX_URL ?? "http://localhost:5175/trpc";
const REQUEST_TIMEOUT_MS = 5_000;

// VITE_CORTEX_MODE=browser runs the backend in the page (used for the GitHub Pages demo).
const link =
  import.meta.env.VITE_CORTEX_MODE === "browser"
    ? localLink(createBrowserBackend())
    : httpBatchLink({
        url: TRPC_URL,
        fetch: (url, options) => {
          return fetch(url, {
            ...options,
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
          });
        },
      });

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

/** Direct tRPC client for mutations; `trpc` below provides TanStack Query options/filters. */
export const trpcClient = createTRPCClient({
  router: routerType<AppRouter>(),
  links: [link],
});

/** Type-safe TanStack Query options & filters generated directly from AppRouter. */
export const trpc = createTRPCOptionsProxy<AppRouter>({
  client: trpcClient,
  queryClient,
});
