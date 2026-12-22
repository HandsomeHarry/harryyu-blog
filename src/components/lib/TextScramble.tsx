// Adapted from Motion Primitives (motion-primitives.com), MIT. See CREDITS.md.
// Changed here: no motion wrapper, the interval is cleaned up, and reduced
// motion skips straight to the final text.
import { useEffect, useState } from "react";

const CHARS = "abcdefghijklmnopqrstuvwxyz?.";

export function TextScramble({ children, duration = 0.7, speed = 0.04 }: { children: string; duration?: number; speed?: number }) {
  const [shown, setShown] = useState(children);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(children);
      return;
    }
    const steps = duration / speed;
    let step = 0;
    const id = setInterval(() => {
      const settled = (step / steps) * children.length;
      setShown(
        [...children].map((c, i) => (c === " " || i < settled ? c : CHARS[Math.floor(Math.random() * CHARS.length)])).join("")
      );
      if (++step > steps) {
        clearInterval(id);
        setShown(children);
      }
    }, speed * 1000);
    return () => clearInterval(id);
  }, [children, duration, speed]);
  return <span aria-hidden="true">{shown}</span>;
}
