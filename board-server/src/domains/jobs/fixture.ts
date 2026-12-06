import type { Requestor } from "@your-org/board-sdk/contract";

export function createRequestors(): Record<string, Requestor> {
  const list: Requestor[] = [
    { id: "req-1", name: "Receiving", kind: "station" },
    { id: "req-2", name: "Packing", kind: "station" },
    { id: "req-3", name: "Shipping", kind: "station" },
    { id: "req-4", name: "Floor operator", kind: "operator" },
  ];
  return Object.fromEntries(list.map((requestor) => [requestor.id, requestor]));
}
