import { Html } from "@react-three/drei";
import styles from "./StationLabel.module.css";

export function StationLabel({ text }: { text: string }) {
  return (
    <Html position={[0, 0.7, 0]} center zIndexRange={[5, 0]}>
      <div className={styles.label}>{text}</div>
    </Html>
  );
}
