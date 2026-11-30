import { ViewTransition, type ReactNode } from "react";

// nav-forward: into a note. nav-back: back to the shelf. nav-lateral: between top-level pages.
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "page-forward", "nav-back": "page-back", "nav-lateral": "page-back", default: "none" }}
      exit={{ "nav-forward": "page-forward", "nav-back": "page-back", "nav-lateral": "page-back", default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
