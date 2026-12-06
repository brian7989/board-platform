import { useBoardData } from "@your-org/board-sdk/widget";

export function Ground() {
  const size = useBoardData((data) => data.floor.size);
  if (!size) return null;

  const span = Math.max(size.width, size.depth);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[size.width, size.depth]} />
        <meshStandardMaterial color="#e5e8ec" />
      </mesh>
      <gridHelper args={[span, Math.round(span), "#c3c9d1", "#d5dae0"]} position={[0, 0, 0]} />
    </>
  );
}
