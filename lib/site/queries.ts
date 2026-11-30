import "server-only";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db/client";
import { siteSettings } from "@/lib/db/schema";
import { DEFAULT_SETTINGS, type SiteSettings } from "./defaults";

export const SETTINGS_TAG = "site-settings";
export const SETTINGS_ID = "site";

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag(SETTINGS_TAG);

  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, SETTINGS_ID)).limit(1);
  if (!row) return DEFAULT_SETTINGS;
  return {
    name: row.name,
    role: row.role,
    city: row.city,
    focus: row.focus,
    intro: row.intro,
    email: row.email,
    portraitColor: row.portraitColor,
    portraitImage: row.portraitImage,
    links: row.links,
    influences: row.influences,
  };
}
