import { useEffect, useRef, useState } from "react";

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

/**
 * Counts up to `value` on mount (from 0) and from the previous value whenever
 * it changes. `format` turns the in-between number into display text, e.g.
 * formatInt / formatPercent. Respects prefers-reduced-motion.
 */
export function AnimatedNumber({ value, format = String, duration = 600 }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [display, setDisplay] = useState(0);
  const currentRef = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const ms = reduce ? 0 : duration;
    // Start from whatever is on screen, so a change mid-count doesn't jump.
    const from = currentRef.current;
    let frame;
    let start;

    const tick = (now) => {
      start ??= now;
      const t = ms ? Math.min(1, (now - start) / ms) : 1;
      const next = from + (target - from) * easeOutCubic(t);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return (
    <>
      <span aria-hidden="true">{format(display)}</span>
      <span className="sr-only">{format(target)}</span>
    </>
  );
}
