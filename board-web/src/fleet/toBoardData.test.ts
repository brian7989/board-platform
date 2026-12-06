import { describe, expect, it } from "vitest";
import type { FleetChangedSubscription, SnapshotQuery } from "./gql/graphql";
import { toBoardData, toBoardPatch } from "./toBoardData";

const snapshot: SnapshotQuery = {
  floor: {
    width: 40,
    depth: 20,
    waypoints: [{ id: "w1", name: "Dock", kind: "CHARGER", position: { x: 1, y: 2 } }],
    edges: [{ id: "e1", from: "w1", to: "w2" }],
  },
  robots: [
    { id: "r1", name: "Ada", status: "IDLE", battery: 0.5, jobId: null },
    { id: "r2", name: "Bo", status: "MOVING", battery: 0.9, jobId: "j1" },
  ],
  poses: [{ robotId: "r1", heading: 1.5, position: { x: 3, y: 4 } }],
  jobs: [{ id: "j1", requestorId: "q1", from: "w1", to: "w2", robotId: null, status: "PICKING_UP", createdAt: 1000 }],
  requestors: [{ id: "q1", name: "Line 1", kind: "OPERATOR" }],
};

describe("toBoardData", () => {
  const data = toBoardData(snapshot);

  it("maps the floor", () => {
    expect(data.floor.size).toEqual({ width: 40, depth: 20 });
    expect(data.floor.waypoints.w1).toEqual({ id: "w1", name: "Dock", kind: "charger", position: { x: 1, y: 2 } });
    expect(data.floor.edges.e1).toEqual({ id: "e1", from: "w1", to: "w2" });
  });

  it("maps enums to the contract's names", () => {
    expect(data.robots.r2.status).toBe("moving");
    expect(data.jobs.j1.status).toBe("pickingUp");
    expect(data.requestors.q1.kind).toBe("operator");
  });

  it("omits null optionals instead of keeping them", () => {
    expect("jobId" in data.robots.r1).toBe(false);
    expect(data.robots.r2.jobId).toBe("j1");
    expect("robotId" in data.jobs.j1).toBe(false);
  });

  it("keys poses by robot id", () => {
    expect(data.poses).toEqual({ r1: { position: { x: 3, y: 4 }, heading: 1.5 } });
  });
});

describe("toBoardPatch", () => {
  const emptyDelta: FleetChangedSubscription["fleetChanged"] = { robots: [], poses: [], jobs: [], removedJobIds: [] };

  it("is empty when nothing changed", () => {
    expect(toBoardPatch(emptyDelta)).toEqual({});
  });

  it("carries only the parts that changed", () => {
    const patch = toBoardPatch({ ...emptyDelta, removedJobIds: ["j9"], poses: snapshot.poses });
    expect(Object.keys(patch).sort()).toEqual(["jobs", "poses"]);
    expect(patch.jobs).toEqual({ removed: ["j9"] });
  });

  it("maps changed jobs and robots", () => {
    const patch = toBoardPatch({ ...emptyDelta, robots: snapshot.robots, jobs: snapshot.jobs });
    expect(Object.keys(patch.robots?.set ?? {})).toEqual(["r1", "r2"]);
    expect(patch.jobs?.set?.j1.status).toBe("pickingUp");
  });
});
