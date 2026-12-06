import { useCallback, useState } from "react";
import { BoardError, genericMessages } from "../../contract/index.js";

/** Wraps an action with `pending` and `error` state. `run` resolves to `undefined` if the action fails. */
export function useBoardAction<A extends unknown[], R>(action: (...args: A) => Promise<R>) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const run = useCallback(
    async (...args: A): Promise<R | undefined> => {
      setPending(true);
      setError(undefined);
      try {
        return await action(...args);
      } catch (e) {
        setError(e instanceof BoardError ? e.message : genericMessages.FAILED);
        return undefined;
      } finally {
        setPending(false);
      }
    },
    [action],
  );

  return { run, pending, error };
}
