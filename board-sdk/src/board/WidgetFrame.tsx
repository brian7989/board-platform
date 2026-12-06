import { useEffect, useRef, useState } from "react";
import type { RemoteProxy } from "penpal";
import type { Actions, BoardData, WidgetApi } from "../contract/index.js";
import { checkedActions } from "./actions.js";
import { changedSlices } from "./connection/changedSlices.js";
import { connectWidget } from "./connection/connectWidget.js";

type Props = { src: string; title: string; data: BoardData | undefined; actions: Actions; height: number | string };

/** A sandboxed widget. It starts from `getSnapshot()`; afterwards only changed slices are pushed. */
export function WidgetFrame({ src, title, data, actions, height }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef({ data, actions });
  latest.current = { data, actions };
  const sent = useRef<BoardData>(undefined);
  const [widget, setWidget] = useState<RemoteProxy<WidgetApi>>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    const connection = connectWidget(frame.current!, {
      getSnapshot: () => latest.current.data,
      ...checkedActions(() => latest.current.actions),
    });
    connection.promise.then(
      (remote) => {
        if (!active) return;
        sent.current = latest.current.data;
        setWidget(remote);
      },
      () => active && setFailed(true),
    );
    return () => {
      active = false;
      setWidget(undefined);
      connection.destroy();
    };
  }, [src]);

  useEffect(() => {
    if (!widget || !data) return;
    const patch = changedSlices(sent.current, data);
    sent.current = data;
    if (Object.keys(patch).length > 0) widget.update(patch).catch(() => {});
  }, [widget, data]);

  return (
    <>
      {failed && <p role="alert">Widget unavailable.</p>}
      <iframe
        ref={frame}
        src={src}
        title={title}
        sandbox="allow-scripts"
        hidden={failed}
        style={{ display: "block", width: "100%", height, border: 0 }}
      />
    </>
  );
}
