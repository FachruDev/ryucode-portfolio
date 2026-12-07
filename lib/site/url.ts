/**
 * The site's public origin, for share images, the feed and the sitemap. SITE_URL wins when set.
 * BETTER_AUTH_URL is already the canonical production address (https://www.ryucode.site), which
 * matters because Vercel's own production host may be the apex that only redirects to www.
 */
export function siteUrl() {
  const url = process.env.SITE_URL || process.env.BETTER_AUTH_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  return (url || "http://localhost:3000").replace(/\/+$/, "");
}
