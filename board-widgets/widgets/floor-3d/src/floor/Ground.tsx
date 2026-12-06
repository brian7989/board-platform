import { useBoardData } from "@your-org/board-sdk/widget";

export function Ground() {
  const size = useBoardData((data) => data.floor.size);
  if (!size) return null;

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[size.width, size.depth]} />
      <meshStandardMaterial color="#dfe3e8" />
    </mesh>
  );
}
