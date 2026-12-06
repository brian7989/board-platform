import styles from "@/components/WidgetFrame.module.css";
import { useWidgetBridge } from "@/hooks/useWidgetBridge";

type WidgetFrameProps = {
  src: string;
  title: string;
};

/** Renders a sandboxed widget iframe connected via Penpal. */
export function WidgetFrame({ src, title }: WidgetFrameProps) {
  const connectFrame = useWidgetBridge();

  return (
    <iframe
      ref={connectFrame}
      src={src}
      title={title}
      sandbox="allow-scripts"
      className={styles.frame}
    />
  );
}
