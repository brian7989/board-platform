import { RobotCard } from "./robots/RobotCard";
import { FloorScene } from "./scene/FloorScene";

export function Widget() {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <FloorScene />
      <RobotCard />
    </div>
  );
}
