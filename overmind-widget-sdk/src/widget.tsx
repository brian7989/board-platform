import { CallOptions, connect, PenpalError, type RemoteProxy, WindowMessenger } from "penpal";
import {
  type ComponentType,
  createContext,
  StrictMode,
  useContext,
  useEffect,
  useState,
  useTransition,
} from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import type { OvermindActions, OvermindData, WidgetApi } from "./types.js";

// -----------------------------------------------------------------------------
// Public widget API
// -----------------------------------------------------------------------------

export function mountWidget(Widget: ComponentType, { hostOrigins }: { hostOrigins: string[] }) {
  const root = document.getElementById("root");
  if (!root) {
    throw new Error("Missing #root element");
  }

  createRoot(root).render(<WidgetRoot Widget={Widget} hostOrigins={hostOrigins} />);
}

export function useOvermindData<T>(select: (data: OvermindData) => T): T | undefined {
  const data = useContext(DataContext);
  return data ? select(data) : undefined;
}

export function useOvermindAction<A extends unknown[], R>(
  select: (actions: OvermindActions) => (...args: A) => Promise<R>,
) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  function run(...args: A) {
    start(async () => {
      setError(undefined);
      try {
        await select(actions)(...args);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Action failed.");
      }
    });
  }

  return { run, pending, error };
}

// -----------------------------------------------------------------------------
// Iframe bridge internals (Penpal + React Context)
// -----------------------------------------------------------------------------

const DataContext = createContext<OvermindData | undefined>(undefined);
const TIMEOUT = new CallOptions({ timeout: 5_000 });
const UNAVAILABLE = "Host didn't respond. Try again.";

let hostConnection: Promise<RemoteProxy<OvermindActions>> | undefined;

function WidgetRoot({ Widget, hostOrigins }: { Widget: ComponentType; hostOrigins: string[] }) {
  const [data, setData] = useState<OvermindData>();

  useEffect(() => {
    const messenger = new WindowMessenger({
      remoteWindow: window.parent,
      allowedOrigins: hostOrigins,
    });
    const conn = connect<OvermindActions>({
      messenger,
      methods: { update: setData } satisfies WidgetApi,
    });
    hostConnection = conn.promise;
    conn.promise.catch(() => {});

    return () => {
      hostConnection = undefined;
      conn.destroy();
    };
  }, [hostOrigins]);

  return (
    <StrictMode>
      <ErrorBoundary fallback={<p role="alert">Something went wrong.</p>}>
        <DataContext.Provider value={data}>
          <Widget />
        </DataContext.Provider>
      </ErrorBoundary>
    </StrictMode>
  );
}

const actions: OvermindActions = {
  createJob: (job) => callHost((h) => h.createJob(job, TIMEOUT)),
  cancelJob: (id) => callHost((h) => h.cancelJob(id, TIMEOUT)),
  pauseRobot: (id) => callHost((h) => h.pauseRobot(id, TIMEOUT)),
  resumeRobot: (id) => callHost((h) => h.resumeRobot(id, TIMEOUT)),
};

async function callHost<T>(fn: (host: RemoteProxy<OvermindActions>) => Promise<T>): Promise<T> {
  if (!hostConnection) {
    throw new Error(UNAVAILABLE);
  }
  try {
    return await fn(await hostConnection);
  } catch (err) {
    if (err instanceof PenpalError) {
      throw new Error(UNAVAILABLE);
    }
    const msg = typeof err === "object" && err && "message" in err ? err.message : undefined;
    throw new Error(typeof msg === "string" ? msg : "Action failed.");
  }
}
