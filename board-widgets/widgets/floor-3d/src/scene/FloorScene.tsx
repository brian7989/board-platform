import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useBoardData } from "@your-org/board-sdk/widget";
import { Floor } from "../floor/Floor";
import { Robots } from "../robots/Robots";

export function FloorScene() {
  const size = useBoardData((data) => data.floor.size);
  if (!size) return <p>Loading floor…</p>;

  const reach = Math.max(size.width, size.depth);
  return (
    <Canvas
      fallback={<p>3D view needs WebGL.</p>}
      camera={{ position: [0, reach * 0.9, reach * 0.8], fov: 45 }}
      style={{ width: "100%", height: "100%" }}
    >
      <color attach="background" args={["#f4f5f7"]} />
      <ambientLight intensity={1.2} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} />
      <OrbitControls target={[0, 0, 0]} maxPolarAngle={Math.PI / 2.1} />
      <Floor />
      <Robots />
    </Canvas>
  );
}
