import { getPublishedEntries } from "@/lib/journal/queries";
import { KINDS } from "@/lib/journal/types";
import { WORDMARK } from "@/lib/site/defaults";
import { getSiteSettings } from "@/lib/site/queries";
import { siteUrl } from "@/lib/site/url";

// Everything in the feed is text from the CMS, so every value is escaped before it goes in.
function xml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function rfc822(date: string) {
  return new Date(`${date}T00:00:00+07:00`).toUTCString();
}

/** RSS 2.0 feed of published entries, newest first. Undated entries are left out. */
export async function GET() {
  const [entries, settings] = await Promise.all([getPublishedEntries(), getSiteSettings()]);
  const base = siteUrl();
  const dated = entries.filter((entry) => entry.date).slice(0, 50);

  const items = dated
    .map((entry) => {
      const link = `${base}/jurnal/${entry.slug}`;
      return `    <item>
      <title>${xml(entry.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(entry.date!)}</pubDate>
      <category>${xml(KINDS[entry.kind])}</category>
      <description>${xml(entry.excerpt || entry.title)}</description>
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${WORDMARK} · jurnal ${settings.name}`)}</title>
    <link>${base}/jurnal</link>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>${xml("Catatan setelah menyelesaikan sesuatu: proyek, buku, kutipan, dan pendapat.")}</description>
    <language>id</language>
${dated[0] ? `    <lastBuildDate>${rfc822(dated[0].date!)}</lastBuildDate>\n` : ""}${items}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
