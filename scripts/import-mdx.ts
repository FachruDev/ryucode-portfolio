// Imports the starter entries in scripts/seed/jurnal/*.mdx into the entries table.
// Existing slugs are skipped. Usage: bun run db:seed [-- --yes]
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { entries } from "../lib/db/schema";
import { confirmTarget, db } from "./db";

const dir = path.join(process.cwd(), "scripts", "seed", "jurnal");

async function main() {
  const files = (await readdir(dir)).filter((file) => file.endsWith(".mdx"));
  confirmTarget(`Importing ${files.length} journal files as published entries.`);

  for (const file of files) {
    const source = (await readFile(path.join(dir, file), "utf8")).replace(/\r\n/g, "\n");
    const match = source.match(/export const meta = (\{[\s\S]*?\n\});\n/);
    if (!match) throw new Error(`${file}: no meta block`);
    // Our own repository files, evaluated once by the owner's script.
    const meta = new Function(`return (${match[1]})`)() as Record<string, unknown>;
    const body = source.slice(match.index! + match[0].length).trim();
    const slug = file.replace(/\.mdx$/, "");

    await db
      .insert(entries)
      .values({
        id: crypto.randomUUID(),
        slug,
        title: String(meta.title),
        kind: meta.kind as "dikerjakan",
        status: "terbit",
        date: (meta.date as string | null) ?? null,
        color: String(meta.color).toUpperCase(),
        cover: meta.cover as "matahari",
        excerpt: String(meta.excerpt ?? ""),
        body,
        desk: (meta.desk as number | undefined) ?? null,
        source: (meta.source as string | undefined) ?? null,
        project: (meta.project as never) ?? null,
      })
      .onConflictDoNothing({ target: entries.slug });
    console.log(`  ${slug}`);
  }
  console.log("Done.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
