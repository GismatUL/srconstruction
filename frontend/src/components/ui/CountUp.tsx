"use client";

import { useEffect, useRef, useState } from "react";

/** Counts a numeric value up when it enters the viewport. Non-numeric values render as-is. */
export function CountUp({ value, duration = 1200 }: { value: string; duration?: number }) {
  const target = /^\d+$/.test(value) ? Number(value) : null;
  const pad = value.length;
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (target === null || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShown("0".padStart(pad, "0"));
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setShown(String(Math.round(target * eased)).padStart(pad, "0"));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, pad, duration]);

  return (
    <span ref={ref} aria-label={value}>
      {shown}
    </span>
  );
}
