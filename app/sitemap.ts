import type { MetadataRoute } from "next";
import { getPublishedEntries } from "@/lib/journal/queries";
import { siteUrl } from "@/lib/site/url";

/** Public pages only. The design-system page and the CMS are noindex and stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const entries = await getPublishedEntries();
  const newest = entries.find((entry) => entry.date)?.date;

  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1, ...(newest ? { lastModified: newest } : {}) },
    { url: `${base}/jurnal`, changeFrequency: "weekly", priority: 0.9, ...(newest ? { lastModified: newest } : {}) },
    { url: `${base}/tentang`, changeFrequency: "monthly", priority: 0.6 },
    ...entries.map((entry) => ({
      url: `${base}/jurnal/${entry.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
      ...(entry.date ? { lastModified: entry.date } : {}),
    })),
  ];
}
