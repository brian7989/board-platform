/** One widget on the board. The board is a 3 × 5 grid that fills the window. */
export type LayoutEntry = {
  id: string;
  title: string;
  src: string;
  /** Grid columns to span, 1–3. Default 1. */
  columns?: number;
  /** Grid rows to span, 1–5. Default 1. */
  rows?: number;
};
