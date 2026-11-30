import type { MDXComponents } from "mdx/types";

// Journal typography is styled by the entry page (app/jurnal/[slug]/entry.module.css), so no overrides here.
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
