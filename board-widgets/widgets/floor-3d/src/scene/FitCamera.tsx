import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import type { PerspectiveCamera } from "three";

// Looking down at the floor from above and slightly in front.
const DIRECTION = { y: 0.85, z: 0.53 };
const MARGIN = 1.1;

/** Moves the camera back just far enough that the whole floor fits the canvas, at any size. */
export function FitCamera({ width, depth }: { width: number; depth: number }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const aspect = useThree((state) => state.size.width / state.size.height);

  useEffect(() => {
    const halfFov = (camera.fov * Math.PI) / 360;
    const fitDepth = (depth * MARGIN) / 2 / Math.tan(halfFov);
    const fitWidth = (width * MARGIN) / 2 / (Math.tan(halfFov) * aspect);
    const distance = Math.max(fitDepth / DIRECTION.y, fitWidth);
    camera.position.set(0, distance * DIRECTION.y, distance * DIRECTION.z);
    camera.lookAt(0, 0, 0);
  }, [camera, aspect, width, depth]);

  return null;
}
