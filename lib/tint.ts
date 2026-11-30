// Next.js keeps visited pages mounted but hidden, so tints are set inline on <html> from effects
// (which stop on hidden pages) rather than from stylesheets (which would all stay active).
export function setPageTint(color: string) {
  const root = document.documentElement.style;
  root.setProperty("--page-tint", color);
  root.removeProperty("--hover-tint");
}

export function previewTint(color: string | null) {
  const root = document.documentElement.style;
  if (color) root.setProperty("--hover-tint", color);
  else root.removeProperty("--hover-tint");
}

export function cx(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).join(" ");
}
