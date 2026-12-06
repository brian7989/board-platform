import { connect, WindowMessenger, type Connection } from "penpal";
import type { BoardApi, WidgetApi } from "../../contract/index.js";

/**
 * Connects to the widget inside `frame`, exposing `board` to it. Rejects after 5 seconds.
 *
 * The frame is sandboxed without allow-same-origin, so its messages report the origin "null"
 * and no origin can be checked. Penpal still ignores any message whose source is not
 * this frame's own contentWindow, so "*" here is scoped to that one window.
 */
export function connectWidget(frame: HTMLIFrameElement, board: BoardApi): Connection<WidgetApi> {
  const messenger = new WindowMessenger({ remoteWindow: frame.contentWindow!, allowedOrigins: ["*"] });
  return connect<WidgetApi>({ messenger, methods: board, timeout: 5000 });
}
