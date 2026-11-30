import type { ReactNode } from "react";
import { cx } from "@/lib/tint";

type Props = {
  color: string;
  pattern: string;
  className?: string;
  children?: ReactNode;
};

/** Placeholder cover art generated from one color. Decorative: the surrounding link or heading names the content. */
export function Cover({ color, pattern, className, children }: Props) {
  return (
    <div className={cx("cover", `cover--${pattern}`, className)} style={{ color, backgroundColor: color }} aria-hidden="true">
      {children}
    </div>
  );
}
