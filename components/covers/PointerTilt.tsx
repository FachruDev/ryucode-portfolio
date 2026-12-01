"use client";

import { useRef, type ReactNode } from "react";

/**
 * Wakes the cover art inside on hover and lets its layers drift a few pixels toward the pointer,
 * deeper layers further. Mouse and pen only; touch keeps the art still. Writes CSS variables to
 * avoid re-renders; the CSS transition eases the drift back to rest when the pointer leaves.
 */
export function PointerTilt({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  function set(x: number, y: number) {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      ref.current?.style.setProperty("--px", x.toFixed(3));
      ref.current?.style.setProperty("--py", y.toFixed(3));
    });
  }

  return (
    <div
      ref={ref}
      className={className}
      data-tilt=""
      data-wake=""
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        const box = event.currentTarget.getBoundingClientRect();
        set(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
      }}
      onPointerLeave={() => set(0, 0)}
    >
      {children}
    </div>
  );
}
