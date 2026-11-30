"use client";

import { useEffect } from "react";
import { setPageTint } from "@/lib/tint";

/**
 * Sets the page's base tint. The <style> tag covers the first paint before hydration;
 * after that the inline value set by the effect wins. `color` is a validated hex value.
 */
export function PageTint({ color }: { color: string }) {
  useEffect(() => {
    setPageTint(color);
  }, [color]);

  return <style>{`:root{--page-tint:${color}}`}</style>;
}
