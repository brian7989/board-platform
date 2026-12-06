import { RobotCard } from "./robots/RobotCard";
import { FloorScene } from "./scene/FloorScene";

export function Widget() {
  return (
    <div className="floor-widget">
      <FloorScene />
      <RobotCard />
    </div>
  );
}
