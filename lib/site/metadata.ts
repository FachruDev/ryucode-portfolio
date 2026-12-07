import { WORDMARK } from "./defaults";

// Next merges metadata shallowly: a page that sets openGraph or alternates replaces the root's
// object whole. Pages spread these so the site name, locale and feed link stay on every page.
export const baseOpenGraph = { siteName: WORDMARK, locale: "id_ID" } as const;
export const feedAlternate = { "application/rss+xml": [{ url: "/rss.xml", title: `${WORDMARK} · jurnal` }] };
