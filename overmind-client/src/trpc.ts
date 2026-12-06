import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink, routerType } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { AppRouter } from "overmind-server/trpc";

const TRPC_URL = import.meta.env.VITE_OVERMIND_URL ?? "http://localhost:5175/trpc";
const REQUEST_TIMEOUT_MS = 5_000;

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
  links: [
    httpBatchLink({
      url: TRPC_URL,
      fetch: (url, options) => {
        return fetch(url, {
          ...options,
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
      },
    }),
  ],
});

/** Type-safe TanStack Query options & filters generated directly from AppRouter. */
export const trpc = createTRPCOptionsProxy<AppRouter>({
  client: trpcClient,
  queryClient,
});
