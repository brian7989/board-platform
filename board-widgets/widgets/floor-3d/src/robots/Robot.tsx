import { useFrame } from "@react-three/fiber";
import { useBoardData } from "@your-org/board-sdk/widget";
import { useRef } from "react";
import type { Group } from "three";
import { toScene } from "../lib/coords";
import { useSelection } from "./selection";
import { robotStatusColors } from "./robotColors";

const EASE_RATE = 8; // higher = snappier

/** Smallest signed angle from `from` to `to`, in (-PI, PI]. */
function angleDelta(from: number, to: number) {
  const twoPi = Math.PI * 2;
  return ((((to - from + Math.PI) % twoPi) + twoPi) % twoPi) - Math.PI;
}

export function Robot({ id }: { id: string }) {
  const robot = useBoardData((data) => data.robots[id]);
  const pose = useBoardData((data) => data.poses[id]);
  const size = useBoardData((data) => data.floor.size);
  const selected = useSelection((state) => state.selectedRobotId === id);
  const select = useSelection((state) => state.select);

  const group = useRef<Group>(null);
  const target = useRef<{ x: number; z: number; rotation: number }>(null);
  const start = useRef<{ position: [number, number, number]; rotation: [number, number, number] }>(undefined);

  if (pose && size) {
    const [x, , z] = toScene(pose.position, size);
    target.current = { x, z, rotation: -pose.heading };
    // Initial placement only: useFrame moves and turns it afterwards. Passing a new pose as props on
    // every render would snap the robot instead of easing it.
    start.current ??= { position: [x, 0, z], rotation: [0, -pose.heading, 0] };
  }

  useFrame((_, delta) => {
    const node = group.current;
    const goal = target.current;
    if (!node || !goal) return;
    const k = 1 - Math.exp(-EASE_RATE * delta);
    node.position.x += (goal.x - node.position.x) * k;
    node.position.z += (goal.z - node.position.z) * k;
    node.rotation.y += angleDelta(node.rotation.y, goal.rotation) * k;
  });

  if (!robot || !start.current) return null;
  const color = robotStatusColors[robot.status];

  return (
    <group
      ref={group}
      position={start.current.position}
      rotation={start.current.rotation}
      onClick={(event) => {
        event.stopPropagation();
        select(id);
      }}
    >
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[0.9, 0.34, 0.6]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[-0.05, 0.47, 0]} castShadow>
        <boxGeometry args={[0.6, 0.1, 0.44]} />
        <meshStandardMaterial color="#f3f4f6" roughness={0.6} />
      </mesh>
      <mesh position={[-0.2, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.16, 16]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[0.55, 0.25, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[0.16, 0.3, 16]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      {selected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.75, 0.9, 32]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
      )}
    </group>
  );
}
