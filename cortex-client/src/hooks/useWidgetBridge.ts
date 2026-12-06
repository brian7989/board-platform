import type { CortexActions, WidgetApi } from "@brian7989/cortex-widget-sdk";
import { useQuery } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/client";
import { connect, type RemoteProxy, WindowMessenger } from "penpal";
import { useCallback, useEffect, useState } from "react";
import { queryClient, trpc, trpcClient } from "@/trpc";

/** Connects a sandboxed iframe via Penpal and pushes live fleet snapshots into it. */
export function useWidgetBridge() {
  const data = useFleetSnapshot();
  const [widget, setWidget] = useState<RemoteProxy<WidgetApi>>();

  const connectFrame = useCallback((iframe: HTMLIFrameElement | null) => {
    if (!iframe?.contentWindow) {
      return;
    }
    const conn = connect<WidgetApi>({
      messenger: new WindowMessenger({ remoteWindow: iframe.contentWindow, allowedOrigins: ["*"] }),
      methods: hostActions,
    });
    conn.promise.then(setWidget).catch(() => {});
    return () => conn.destroy();
  }, []);

  useEffect(() => {
    if (widget && data) {
      widget.update(data).catch(() => {});
    }
  }, [widget, data]);

  return connectFrame;
}

// -----------------------------------------------------------------------------
// tRPC data & actions bridged to widgets
// -----------------------------------------------------------------------------

function useFleetSnapshot() {
  return useQuery(trpc.snapshot.queryOptions(undefined, { refetchInterval: 250 })).data;
}

const hostActions: CortexActions = {
  createJob: (job) => forward(trpcClient.jobs.create.mutate(job)),
  cancelJob: (id) => forward(trpcClient.jobs.cancel.mutate(id)),
  pauseRobot: (id) => forward(trpcClient.robots.pause.mutate(id)),
  resumeRobot: (id) => forward(trpcClient.robots.resume.mutate(id)),
};

async function forward<T>(promise: Promise<T>): Promise<T> {
  try {
    const result = await promise;
    void queryClient.invalidateQueries();
    return result;
  } catch (err) {
    if (err instanceof TRPCClientError && err.data?.code) {
      throw { code: err.data.code, message: err.message };
    }
    throw { code: "UNAVAILABLE", message: "Cortex didn't respond. Try again." };
  }
}
