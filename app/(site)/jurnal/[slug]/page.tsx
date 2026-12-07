import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EntryFallback, EntryView } from "@/components/journal/EntryView";
import { getPublishedEntries, getPublishedEntry } from "@/lib/journal/queries";
import { baseOpenGraph, feedAlternate } from "@/lib/site/metadata";

export async function generateStaticParams() {
  const entries = await getPublishedEntries();
  // Cache Components needs at least one param to prerender; unknown slugs still render on demand.
  return entries.length ? entries.map((entry) => ({ slug: entry.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/jurnal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedEntry(slug);
  if (!data) return {};
  const { entry } = data;
  const description = entry.excerpt || undefined;
  return {
    title: entry.title,
    description,
    alternates: { canonical: `/jurnal/${entry.slug}`, types: feedAlternate },
    // The share image comes from opengraph-image.tsx next to this page.
    openGraph: { ...baseOpenGraph, type: "article", title: entry.title, description, url: `/jurnal/${entry.slug}`, ...(entry.date ? { publishedTime: entry.date } : {}) },
  };
}

// The slug is request data, so the entry is read inside Suspense. Slugs from generateStaticParams
// are prerendered whole and never show the fallback; a slug added after the build streams in.
export default function EntryPage({ params }: PageProps<"/jurnal/[slug]">) {
  return (
    <Suspense fallback={<EntryFallback />}>
      <Entry params={params} />
    </Suspense>
  );
}

async function Entry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublishedEntry(slug);
  if (!data) notFound();
  return <EntryView entry={data.entry} older={data.older} newer={data.newer} />;
}
