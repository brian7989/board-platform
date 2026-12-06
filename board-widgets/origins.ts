// Pages allowed to host widgets. Set VITE_BOARD_ORIGINS for a real deployment.
export const boardOrigins: string[] = (
  import.meta.env.VITE_BOARD_ORIGINS ?? "http://localhost:5173,http://localhost:5174"
).split(",");
