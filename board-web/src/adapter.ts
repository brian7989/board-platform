// The only place that knows backend shapes. Replace the fixtures with your GraphQL data.
import type { Item } from "@your-org/board-sdk/contract";

const rows = [
  { id: "1", name: "Invite team", completed: false, description: "Send the invitations" },
  { id: "2", name: "Write docs", completed: false, description: "Cover the SDK" },
  { id: "3", name: "Plan launch", completed: false, description: "Pick a date" },
];

/** Backend rows to widget-facing items. Fields are listed explicitly so nothing else leaks. */
export function readItems(): Item[] {
  return rows.map((r) => ({ id: r.id, title: r.name, completed: r.completed, description: r.description }));
}
