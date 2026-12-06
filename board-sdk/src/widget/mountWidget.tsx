import { StrictMode, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";
import { connectBoard } from "./connection/connectBoard.js";

/** Connects to the board and renders the widget into `#root`. */
export function mountWidget(Widget: ComponentType, { boardOrigins }: { boardOrigins: string[] }): void {
  connectBoard(boardOrigins);
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ErrorBoundary fallback={<p role="alert">Something went wrong.</p>}>
        <Widget />
      </ErrorBoundary>
    </StrictMode>,
  );
}
