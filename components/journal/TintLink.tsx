"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { previewTint } from "@/lib/tint";

type Props = ComponentProps<typeof Link> & { tint: string };

/** A link that previews its color on the page background while hovered or focused. */
export function TintLink({ tint, onMouseEnter, onMouseLeave, onFocus, onBlur, ...rest }: Props) {
  return (
    <Link
      {...rest}
      onMouseEnter={(e) => {
        previewTint(tint);
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        previewTint(tint);
        onFocus?.(e);
      }}
      onMouseLeave={(e) => {
        previewTint(null);
        onMouseLeave?.(e);
      }}
      onBlur={(e) => {
        previewTint(null);
        onBlur?.(e);
      }}
    />
  );
}
