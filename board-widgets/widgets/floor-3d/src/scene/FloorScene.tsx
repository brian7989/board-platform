import { Text } from "@mantine/core";
import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useBoardData } from "@your-org/board-sdk/widget";
import { Floor } from "../floor/Floor";
import { Robots } from "../robots/Robots";
import { FitCamera } from "./FitCamera";

export function FloorScene() {
  const size = useBoardData((data) => data.floor.size);
  if (!size) {
    return (
      <Text size="sm" c="dimmed" p="md">
        Loading floor…
      </Text>
    );
  }

  const reach = Math.max(size.width, size.depth);
  return (
    <Canvas
      shadows="soft"
      dpr={[1, 2]}
      fallback={<Text size="sm" c="dimmed" p="md">3D view needs WebGL.</Text>}
      camera={{ fov: 40 }}
    >
      <color attach="background" args={["#f4f5f7"]} />
      <hemisphereLight args={["#ffffff", "#c9ced6", 0.9]} />
      <directionalLight
        position={[reach * 0.5, reach, reach * 0.4]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={1}
        shadow-camera-far={reach * 4}
        shadow-bias={-0.0005}
      />
      <FitCamera width={size.width} depth={size.depth} />
      <OrbitControls target={[0, 0, 0]} maxPolarAngle={Math.PI / 2.1} />
      <Floor />
      <Robots />
    </Canvas>
  );
}
