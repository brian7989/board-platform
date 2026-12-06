import { Edges } from "./Edges";
import { Ground } from "./Ground";
import { Waypoints } from "./Waypoints";

export function Floor() {
  return (
    <>
      <Ground />
      <Edges />
      <Waypoints />
    </>
  );
}
