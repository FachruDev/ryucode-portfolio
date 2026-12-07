import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const dir = path.join(process.cwd(), "assets", "fonts");

/** The site's three families, as next/og expects them. Read once per server instance. */
export const ogFonts = Promise.all([
  readFile(path.join(dir, "BricolageGrotesque-ExtraBold.ttf")),
  readFile(path.join(dir, "InstrumentSerif-Italic.ttf")),
  readFile(path.join(dir, "FragmentMono-Regular.ttf")),
]).then(([display, serif, mono]) => [
  { name: "Display", data: display, weight: 800 as const, style: "normal" as const },
  { name: "Serif", data: serif, weight: 400 as const, style: "italic" as const },
  { name: "Mono", data: mono, weight: 400 as const, style: "normal" as const },
]);

export const OG_SIZE = { width: 1200, height: 630 };
